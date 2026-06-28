import { IPlugin, PluginContext, OrionEvent, OrionEventType } from '../../interfaces/IPlugin';
import { EventBus } from '../../bus/EventBus';
import { spawn } from 'child_process';
import readline from 'readline';

export class AmassProvider implements IPlugin {
  public id = 'amass-discovery';
  public name = 'OWASP Amass';
  public version = '1.0.0';
  public type = 'DISCOVERY' as const;

  private eventBus = EventBus.getInstance();

  async initialize(context: PluginContext): Promise<void> {
    console.log(`[AmassProvider] Initialized`);
  }

  async start(): Promise<void> {
    console.log(`[AmassProvider] Started`);
  }

  async stop(): Promise<void> {
    console.log(`[AmassProvider] Stopped`);
  }

  getSupportedEvents(): string[] {
    return [];
  }

  async handleEvent(event: OrionEvent): Promise<void> {}

  private validateTarget(target: string): boolean {
    const regex = /^[a-zA-Z0-9.-]+$/;
    return regex.test(target);
  }

  async execute(config: Record<string, any>): Promise<any> {
    const target = config.target;
    if (!target) throw new Error('Target is required');
    if (!this.validateTarget(target)) throw new Error('Invalid target format');

    console.log(`[AmassProvider] Initiating real scan against target: ${target}...`);
    
    return new Promise((resolve, reject) => {
      // Use spawn instead of exec to prevent SSRF
      const amassProcess = spawn('amass', ['enum', '-d', target]);
      const findings: any[] = [];
      const rl = readline.createInterface({ input: amassProcess.stdout });

      rl.on('line', (line) => {
        // Send raw output for AI Feed stream
        this.eventBus.publish({
          type: OrionEventType.FINDING_REPORTED,
          timestamp: new Date(),
          source: this.id,
          payload: { target, log: line }
        });

        // Basic domain extraction
        if (line.includes(target) && !line.includes('Starting')) {
          findings.push({ domain: line });
          
          this.eventBus.publish({
            type: OrionEventType.ASSET_DISCOVERED,
            timestamp: new Date(),
            source: this.id,
            payload: {
              target,
              subdomain: line
            }
          });
        }
      });

      amassProcess.stderr.on('data', (data) => {
        console.error(`[AmassProvider] Error: ${data.toString()}`);
      });

      amassProcess.on('close', (code) => {
        if (code !== 0) {
          reject(new Error(`amass exited with code ${code}`));
        } else {
          console.log(`[AmassProvider] Scan complete. Found ${findings.length} subdomains.`);
          resolve({ status: 'success', target, findings });
        }
      });
      
      amassProcess.on('error', (err) => {
        reject(new Error(`Failed to start amass: ${err.message}. Is it installed?`));
      });
    });
  }
}
