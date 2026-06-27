import { CapabilityRegistry, Capability } from '../capabilities/CapabilityRegistry';
import { IProvider } from '../providers/IProvider';
import crypto from 'crypto';

export interface ExecutionJobData {
  capability: Capability;
  context: Record<string, any>;
  providerId?: string; // Optional: force a specific provider
}

interface LocalJob {
  id: string;
  data: ExecutionJobData;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  error?: Error;
}

export class ExecutionEngine {
  private static instance: ExecutionEngine;
  private queue: LocalJob[] = [];
  private isProcessing = false;
  private intervalId?: NodeJS.Timeout;

  private constructor() {
    // Simple local polling loop to simulate worker (every 1 second)
    this.intervalId = setInterval(() => this.processNextJob(), 1000);
  }

  public static getInstance(): ExecutionEngine {
    if (!ExecutionEngine.instance) {
      ExecutionEngine.instance = new ExecutionEngine();
    }
    return ExecutionEngine.instance;
  }

  /**
   * Enqueue a task based on capability
   */
  public async submitTask(capability: Capability, context: Record<string, any>, providerId?: string): Promise<string> {
    const job: LocalJob = {
      id: crypto.randomUUID(),
      data: { capability, context, providerId },
      status: 'pending'
    };
    
    this.queue.push(job);
    console.log(`[ExecutionEngine] Enqueued task for ${capability}, Job ID: ${job.id}`);
    
    // Trigger immediate processing attempt
    setImmediate(() => this.processNextJob());
    
    return job.id;
  }

  private async processNextJob() {
    if (this.isProcessing) return; // Prevent concurrent processing in this simple queue
    
    const nextJobIndex = this.queue.findIndex(j => j.status === 'pending');
    if (nextJobIndex === -1) return;

    this.isProcessing = true;
    const job = this.queue[nextJobIndex];
    job.status = 'processing';

    try {
      const result = await this.executeJob(job);
      job.status = 'completed';
      console.log(`[ExecutionEngine] Job ${job.id} completed successfully.`);
      // TODO: EventBus emit completion
    } catch (err: any) {
      job.status = 'failed';
      job.error = err;
      console.log(`[ExecutionEngine] Job ${job.id} failed: ${err.message}`);
      // TODO: EventBus emit failure
    } finally {
      this.isProcessing = false;
      // Trigger next job immediately if any
      setImmediate(() => this.processNextJob());
    }
  }

  private async executeJob(job: LocalJob): Promise<any> {
    const registry = CapabilityRegistry.getInstance();
    const providers = registry.getProvidersForCapability(job.data.capability);

    if (!providers || providers.length === 0) {
      throw new Error(`No providers registered for capability: ${job.data.capability}`);
    }

    const selectedProviderId = job.data.providerId || providers[0];
    console.log(`[ExecutionEngine] Processing job ${job.id} using provider ${selectedProviderId}`);
    
    // Placeholder execution logic
    return { status: 'success', provider: selectedProviderId, executedCapability: job.data.capability };
  }

  public async shutdown() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
    console.log('[ExecutionEngine] Shut down local queue.');
  }
}
