import { AmassProvider } from '../../src/providers/discovery/AmassProvider';
import * as child_process from 'child_process';
import { EventEmitter } from 'events';

jest.mock('child_process');

describe('AmassProvider', () => {
  let provider: AmassProvider;

  beforeEach(() => {
    provider = new AmassProvider();
    jest.clearAllMocks();
  });

  it('should execute amass successfully', async () => {
    const mockSpawn = child_process.spawn as jest.Mock;
    const mockProcess = new EventEmitter() as any;
    
    mockProcess.stdout = new (require('stream').Readable)();
    mockProcess.stdout._read = () => {};
    mockProcess.stderr = new (require('stream').Readable)();
    mockProcess.stderr._read = () => {};
    
    mockSpawn.mockReturnValue(mockProcess);

    const executePromise = provider.execute({ target: 'example.com' });

    // Simulate stdout and exit
    mockProcess.stdout.push('api.example.com\nwww.example.com\n');
    mockProcess.emit('close', 0);

    const result = await executePromise;

    expect(mockSpawn).toHaveBeenCalledWith('amass', ['enum', '-d', 'example.com']);
    expect(result.status).toBe('success');
    expect(result.findings).toBeDefined();
  });

  it('should reject invalid targets', async () => {
    await expect(provider.execute({ target: 'example.com; rm -rf /' }))
      .rejects.toThrow('Invalid target format');
  });
});
