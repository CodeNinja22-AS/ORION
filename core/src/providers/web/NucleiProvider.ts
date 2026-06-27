import { exec } from 'child_process';
import * as util from 'util';
import { IProvider, ProviderMetadata, ProviderStats } from '../IProvider';
import { Capability } from '../../capabilities/CapabilityRegistry';

const execAsync = util.promisify(exec);

export class NucleiProvider implements IProvider {
  public metadata: ProviderMetadata = {
    id: 'nuclei-scanner-01',
    displayName: 'ProjectDiscovery Nuclei',
    version: '1.0.0',
    description: 'Fast and customizable vulnerability scanner.',
    author: 'O.R.I.O.N. Core',
    priority: 15
  };

  public capabilities = [Capability.WEB_CONTENT_DISCOVERY, Capability.HTTP_ANALYSIS];
  public status: 'ACTIVE' | 'DISABLED' | 'UNAVAILABLE' = 'UNAVAILABLE';
  public stats: ProviderStats = { executionCount: 0, failureCount: 0, averageRuntimeMs: 0 };
  
  private target!: string;

  public async initialize(): Promise<void> {}

  public async healthCheck(): Promise<boolean> {
    try {
      await execAsync('nuclei -version');
      this.status = 'ACTIVE';
      return true;
    } catch {
      this.status = 'UNAVAILABLE';
      return false;
    }
  }

  public validateConfig(config: Record<string, any>): boolean {
    if (!config.target) return false;
    this.target = config.target;
    return true;
  }

  public async execute(context: Record<string, any>): Promise<any> {
    if (this.status !== 'ACTIVE') throw new Error('Nuclei is unavailable on this host.');
    console.log(`[NucleiProvider] Scanning ${this.target}`);
    const start = Date.now();
    try {
      // In production: nuclei -u ${this.target} -json-export out.json
      const { stdout } = await execAsync(`echo '{"template-id": "tech-detect", "host": "${this.target}"}'`);
      this.stats.executionCount++;
      this.stats.averageRuntimeMs = (this.stats.averageRuntimeMs + (Date.now() - start)) / 2;
      return { rawData: stdout, status: 'SUCCESS' };
    } catch (e: any) {
      this.stats.failureCount++;
      return { status: 'FAILED', error: e.message };
    }
  }

  public async cancel(): Promise<void> {}
  public async cleanup(): Promise<void> {}
}
