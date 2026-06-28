import { FfufProvider } from '../../src/providers/content/FfufProvider';
import * as child_process from 'child_process';
import { EventEmitter } from 'events';

jest.mock('child_process');

describe('FfufProvider', () => {
  let provider: FfufProvider;

  beforeEach(() => {
    provider = new FfufProvider();
    provider.status = 'ACTIVE';
    jest.clearAllMocks();
  });

  it('should execute ffuf successfully', async () => {
    const mockSpawn = child_process.spawn as jest.Mock;
    const mockProcess = new EventEmitter() as any;
    mockProcess.stdout = new EventEmitter();
    mockProcess.stderr = new EventEmitter();
    
    mockSpawn.mockReturnValue(mockProcess);

    const executePromise = provider.execute({ target: 'http://127.0.0.1', wordlist: 'wordlist.txt' });

    // Simulate stdout and exit
    mockProcess.stdout.emit('data', Buffer.from('{"results": []}'));
    mockProcess.emit('close', 0);

    const result = await executePromise;

    expect(mockSpawn).toHaveBeenCalledWith('ffuf', ['-u', 'http://127.0.0.1/FUZZ', '-w', 'wordlist.txt', '-o', 'out.json', '-of', 'json']);
    expect(result.status).toBe('COMPLETED');
    expect(result.raw).toContain('{"results": []}');
  });

  it('should reject invalid targets', async () => {
    await expect(provider.execute({ target: 'http://127.0.0.1; rm -rf /', wordlist: 'wordlist.txt' }))
      .rejects.toThrow('Invalid target format');
  });
});
