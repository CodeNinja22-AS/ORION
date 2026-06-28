import { ExecutionEngine } from '../src/execution/ExecutionEngine';
import { EventBus } from '../src/bus/EventBus';
import { ServiceRegistry } from '../src/registry/ServiceRegistry';
import { OrionEventType } from '../src/interfaces/IPlugin';
import crypto from 'crypto';

describe('ExecutionEngine', () => {
  let engine: ExecutionEngine;
  let eventBus: EventBus;
  let registry: ServiceRegistry;

  beforeEach(async () => {
    engine = new ExecutionEngine();
    eventBus = EventBus.getInstance();
    registry = ServiceRegistry.getInstance();
    await engine.initialize({});
  });

  afterEach(async () => {
    await engine.stop();
  });

  it('should initialize fastq and process a job successfully', async () => {
    const mockProvider = {
      id: 'mock-provider',
      execute: jest.fn().mockResolvedValue({ status: 'success' })
    };
    registry.register('mock-provider', mockProvider as any);
    const jobId = crypto.randomUUID();
    await engine.queueJob({
      id: jobId,
      providerId: 'mock-provider',
      context: { target: '127.0.0.1' },
      status: 'PENDING'
    });

    // Wait for the queue to drain
    await (engine as any).queue.drained();

    expect(mockProvider.execute).toHaveBeenCalledWith({ target: '127.0.0.1' });
  });

  it('should emit TASK_FAILED on execution error', async () => {
    const mockProvider = {
      id: 'mock-provider-fail',
      execute: jest.fn().mockRejectedValue(new Error('Provider error'))
    };
    registry.register('mock-provider-fail', mockProvider as any);

    let failedEvent: any = null;
    eventBus.subscribe(OrionEventType.TASK_FAILED, (e) => {
      failedEvent = e;
    });

    const jobId = crypto.randomUUID();
    await engine.queueJob({
      id: jobId,
      providerId: 'mock-provider-fail',
      context: {},
      status: 'PENDING'
    });

    await (engine as any).queue.drained();
    expect(mockProvider.execute).toHaveBeenCalled();
    expect(failedEvent).toBeDefined();
    expect(failedEvent.payload.jobId).toBe(jobId);
  });
});
