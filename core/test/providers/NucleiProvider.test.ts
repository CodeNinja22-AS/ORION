import { NucleiProvider } from '../../src/providers/web/NucleiProvider';
import * as child_process from 'child_process';
import { EventEmitter } from 'events';

jest.mock('child_process');

describe('NucleiProvider', () => {
  let provider: NucleiProvider;

  beforeEach(() => {
    provider = new NucleiProvider();
    provider.status = 'ACTIVE';
    jest.clearAllMocks();
  });

  it('should execute nuclei successfully', async () => {
    const mockSpawn = child_process.spawn as jest.Mock;
    const mockProcess = new EventEmitter() as any;
    mockProcess.stdout = new EventEmitter();
    mockProcess.stderr = new EventEmitter();
    
    mockSpawn.mockReturnValue(mockProcess);

    const executePromise = provider.execute({ target: 'http://example.com' });

    // Simulate stdout and exit
    mockProcess.stdout.emit('data', Buffer.from('{"template-id": "tech-detect"}'));
    mockProcess.emit('close', 0);

    const result = await executePromise;

    expect(mockSpawn).toHaveBeenCalledWith('nuclei', ['-u', 'http://example.com', '-json-export', 'out.json']);
    expect(result.status).toBe('COMPLETED');
    expect(result.raw).toContain('tech-detect');
  });

  it('should reject invalid targets', async () => {
    await expect(provider.execute({ target: 'http://example.com; rm -rf /' }))
      .rejects.toThrow('Invalid target format');
  });
});
