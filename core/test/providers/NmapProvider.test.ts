import { NmapProvider } from '../../src/providers/discovery/NmapProvider';
import * as child_process from 'child_process';
import { EventEmitter } from 'events';

jest.mock('child_process');

describe('NmapProvider', () => {
  let provider: NmapProvider;

  beforeEach(() => {
    provider = new NmapProvider();
    jest.clearAllMocks();
  });

  it('should execute nmap successfully', async () => {
    const mockSpawn = child_process.spawn as jest.Mock;
    const mockProcess = new EventEmitter() as any;
    
    mockProcess.stdout = new (require('stream').Readable)();
    mockProcess.stdout._read = () => {};
    mockProcess.stderr = new (require('stream').Readable)();
    mockProcess.stderr._read = () => {};
    
    mockSpawn.mockReturnValue(mockProcess);

    const executePromise = provider.execute({ target: '127.0.0.1' });

    // Simulate stdout and exit
    mockProcess.stdout.push('Nmap scan report for 127.0.0.1\nPorts: 80/open/tcp//http///\n');
    mockProcess.emit('close', 0);

    const result = await executePromise;

    expect(mockSpawn).toHaveBeenCalledWith('nmap', ['-sT', '-F', '-oG', '-', '127.0.0.1']);
    expect(result.status).toBe('success');
    expect(result.findings).toBeDefined();
  });

  it('should reject invalid targets', async () => {
    await expect(provider.execute({ target: '127.0.0.1; rm -rf /' }))
      .rejects.toThrow('Invalid target format');
  });
});
