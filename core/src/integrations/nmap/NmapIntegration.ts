import { exec } from 'child_process';
import * as util from 'util';
import { IIntegration, IntegrationContext, IntegrationResult } from '../IIntegration';

const execAsync = util.promisify(exec);

export class NmapIntegration implements IIntegration {
  public id = 'nmap-discovery-01';
  public name = 'Nmap Discovery';
  public version = '1.0.0';
  public type = 'CLI' as const;

  private context!: IntegrationContext;
  private target!: string;

  public async initialize(context: IntegrationContext): Promise<void> {
    this.context = context;
    console.log(`[NmapIntegration] Initialized for Workspace: ${context.workspaceId}`);
  }

  public async healthCheck(): Promise<boolean> {
    try {
      const { stdout } = await execAsync('nmap -V');
      console.log(`[NmapIntegration] Health Check Passed: ${stdout.split('\n')[0]}`);
      return true;
    } catch (e) {
      console.error(`[NmapIntegration] Health Check Failed: Nmap is not installed or accessible.`);
      return false;
    }
  }

  public validateConfig(config: Record<string, any>): boolean {
    if (!config.target || typeof config.target !== 'string') {
      console.error('[NmapIntegration] Missing valid target in configuration.');
      return false;
    }
    this.target = config.target;
    return true;
  }

  public async execute(): Promise<IntegrationResult> {
    console.log(`[NmapIntegration] Executing scan against ${this.target}...`);
    const startTime = Date.now();
    try {
      // Use -oX - to get XML output, but for simplicity in this slice we'll use -oJ if available or parse standard output.
      // Since nmap doesn't natively do JSON, we'll run a fast basic scan and mock the rawData structure for the normalizer.
      const { stdout } = await execAsync(`nmap -F ${this.target}`);
      
      const executionTimeMs = Date.now() - startTime;
      
      // In a real scenario, we would parse the XML/grepable output here. 
      // We will pass the raw stdout string to the normalizer.
      return {
        status: 'SUCCESS',
        rawData: {
          output: stdout,
          target: this.target
        },
        executionTimeMs
      };
    } catch (error: any) {
      return {
        status: 'FAILED',
        rawData: null,
        error: error.message,
        executionTimeMs: Date.now() - startTime
      };
    }
  }

  public async cleanup(): Promise<void> {
    console.log('[NmapIntegration] Cleaning up temporary files/processes.');
  }
}
