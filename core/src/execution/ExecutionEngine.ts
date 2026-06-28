import { ServiceRegistry } from '../registry/ServiceRegistry';
import { IPlugin } from '../interfaces/IPlugin';
import { EventBus } from '../bus/EventBus';
import { OrionEventType } from '../interfaces/IPlugin';
import * as fastq from 'fastq';
import type { queueAsPromised } from 'fastq';
import crypto from 'crypto';
import { PrismaClient } from '@prisma/client';

export interface ExecutionJobData {
  id: string;
  providerId: string;
  context: Record<string, any>;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
}

export class ExecutionEngine implements IPlugin {
  public id = 'execution-engine';
  public name = 'Execution Engine';
  public version = '1.0.0';
  public type = 'INTELLIGENCE' as const;

  private queue!: queueAsPromised<ExecutionJobData>;
  private eventBus = EventBus.getInstance();
  private registry = ServiceRegistry.getInstance();
  private prisma = new PrismaClient();

  public async initialize(context: any): Promise<void> {
    const concurrency = 5; // Allow 5 concurrent provider executions
    this.queue = fastq.promise(this.worker.bind(this), concurrency);
    console.log(`[ExecutionEngine] Initialized with concurrency ${concurrency}`);

    // Load PENDING jobs from database on startup
    const pendingJobs = await this.prisma.job.findMany({
      where: { status: 'PENDING' }
    });

    for (const job of pendingJobs) {
      console.log(`[ExecutionEngine] Resuming pending job ${job.id}`);
      this.queue.push({
        id: job.id,
        providerId: job.providerId,
        context: { target: job.target },
        status: 'PENDING'
      }).catch(err => {
        console.error(`[ExecutionEngine] Resumed job ${job.id} failed in queue:`, err);
      });
    }
  }

  public async start(): Promise<void> {
    console.log('[ExecutionEngine] Started.');
  }

  public async stop(): Promise<void> {
    console.log('[ExecutionEngine] Stopping, waiting for queue to drain...');
    if (this.queue && !this.queue.idle()) {
      await this.queue.drained();
    }
    await this.prisma.$disconnect();
    console.log('[ExecutionEngine] Stopped.');
  }

  public getSupportedEvents(): string[] {
    return [OrionEventType.TASK_QUEUED];
  }

  public async handleEvent(event: any): Promise<void> {
    if (event.type === OrionEventType.TASK_QUEUED) {
      this.queueJob(event.payload);
    }
  }

  /**
   * Enqueue a task for a specific provider
   */
  public async queueJob(data: ExecutionJobData): Promise<void> {
    if (!data.id) data.id = crypto.randomUUID();
    data.status = 'PENDING';
    
    // Save job to db
    await this.prisma.job.create({
      data: {
        id: data.id,
        providerId: data.providerId,
        target: data.context.target || JSON.stringify(data.context),
        status: data.status,
      }
    });

    console.log(`[ExecutionEngine] Enqueued job ${data.id} for provider ${data.providerId}`);
    
    // Push to fastq
    this.queue.push(data).catch(err => {
      console.error(`[ExecutionEngine] Job ${data.id} failed in queue:`, err);
    });
  }

  private async worker(job: ExecutionJobData): Promise<void> {
    console.log(`[ExecutionEngine] Worker processing job ${job.id}`);
    job.status = 'PROCESSING';
    
    await this.prisma.job.update({
      where: { id: job.id },
      data: { status: 'RUNNING' }
    });
    
    try {
      const provider = this.registry.get(job.providerId) as any;
      if (!provider) {
        throw new Error(`Provider ${job.providerId} not found in ServiceRegistry`);
      }

      if (typeof provider.execute !== 'function') {
        throw new Error(`Provider ${job.providerId} does not implement execute()`);
      }

      // Execute the provider
      const result = await provider.execute(job.context.config || job.context);
      
      job.status = 'COMPLETED';
      await this.prisma.job.update({
        where: { id: job.id },
        data: { status: 'COMPLETED', result: JSON.stringify(result) }
      });

      console.log(`[ExecutionEngine] Job ${job.id} completed successfully.`);
      
      this.eventBus.publish({
        type: OrionEventType.TASK_COMPLETED,
        source: this.id,
        timestamp: new Date(),
        payload: { jobId: job.id, result }
      });
      
    } catch (err: any) {
      job.status = 'FAILED';
      await this.prisma.job.update({
        where: { id: job.id },
        data: { status: 'FAILED', error: err.message }
      });
      console.error(`[ExecutionEngine] Job ${job.id} failed: ${err.message}`);
      
      this.eventBus.publish({
        type: OrionEventType.TASK_FAILED,
        source: this.id,
        timestamp: new Date(),
        payload: { jobId: job.id, error: err.message }
      });
      throw err;
    }
  }
}
