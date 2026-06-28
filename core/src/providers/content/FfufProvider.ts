import { spawn } from 'child_process';
import { IProvider, ProviderMetadata, ProviderStats } from '../IProvider';
import { Capability } from '../../capabilities/CapabilityRegistry';

export class FfufProvider implements IProvider {
  public metadata: ProviderMetadata = {
    id: 'ffuf-fuzzer-01',
    displayName: 'Ffuf (Fuzz Faster U Fool)',
    version: '1.0.0',
    description: 'Fast web fuzzer written in Go.',
    author: 'O.R.I.O.N. Core',
    priority: 30
  };

  public capabilities = [Capability.WEB_CONTENT_DISCOVERY];
  public status: 'ACTIVE' | 'DISABLED' | 'UNAVAILABLE' = 'UNAVAILABLE';
  public stats: ProviderStats = { executionCount: 0, failureCount: 0, averageRuntimeMs: 0 };
  
  private target!: string;
  private wordlist!: string;

  public async initialize(): Promise<void> {}

  public async healthCheck(): Promise<boolean> {
    return new Promise((resolve) => {
      const p = spawn('ffuf', ['-V']);
      p.on('close', (code) => {
        if (code === 0) {
          this.status = 'ACTIVE';
          resolve(true);
        } else {
          this.status = 'UNAVAILABLE';
          resolve(false);
        }
      });
      p.on('error', () => {
        this.status = 'UNAVAILABLE';
        resolve(false);
      });
    });
  }

  public validateConfig(config: Record<string, any>): boolean {
    if (!config.target || !config.wordlist) return false;
    
    // Basic regex validation to prevent injection on target string
    if (!/^https?:\/\/[a-zA-Z0-9.-_]+(:\d+)?(\/.*)?$/.test(config.target)) return false;
    
    this.target = config.target;
    this.wordlist = config.wordlist;
    return true;
  }

  public async execute(context: Record<string, any>): Promise<any> {
    if (this.status !== 'ACTIVE') throw new Error('Ffuf is unavailable.');
    if (!this.validateConfig(context)) throw new Error('Invalid target format');

    const start = Date.now();
    return new Promise((resolve, reject) => {
      const child = spawn('ffuf', ['-u', `${this.target}/FUZZ`, '-w', this.wordlist, '-o', 'out.json', '-of', 'json']);
      let output = '';
      
      child.stdout.on('data', (data) => output += data.toString());
      child.stderr.on('data', (data) => output += data.toString());

      child.on('close', (code) => {
        this.stats.executionCount++;
        this.stats.averageRuntimeMs = (this.stats.averageRuntimeMs + (Date.now() - start)) / 2;
        
        if (code === 0) {
          resolve({ status: 'COMPLETED', raw: output });
        } else {
          this.stats.failureCount++;
          reject(new Error(`Ffuf failed with exit code ${code}: ${output}`));
        }
      });

      child.on('error', (err) => {
        this.stats.failureCount++;
        reject(err);
      });
    });
  }

  public async cancel(): Promise<void> {}
  public async cleanup(): Promise<void> {}
}
