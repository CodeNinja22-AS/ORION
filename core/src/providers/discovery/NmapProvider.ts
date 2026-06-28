import { IPlugin, PluginContext, OrionEvent, OrionEventType } from '../../interfaces/IPlugin';
import { EventBus } from '../../bus/EventBus';
import { spawn } from 'child_process';
import readline from 'readline';

export class NmapProvider implements IPlugin {
  public id = 'nmap-discovery';
  public name = 'Nmap Discovery';
  public version = '1.0.0';
  public type = 'DISCOVERY' as const;

  private eventBus = EventBus.getInstance();

  async initialize(context: PluginContext): Promise<void> {
    console.log(`[NmapProvider] Initialized`);
  }

  async start(): Promise<void> {
    console.log(`[NmapProvider] Started`);
  }

  async stop(): Promise<void> {
    console.log(`[NmapProvider] Stopped`);
  }

  getSupportedEvents(): string[] {
    return [];
  }

  async handleEvent(event: OrionEvent): Promise<void> {}

  private validateTarget(target: string): boolean {
    // Basic regex for IPv4 or hostname
    const regex = /^[a-zA-Z0-9.-]+$/;
    return regex.test(target);
  }

  async execute(config: Record<string, any>): Promise<any> {
    const target = config.target;
    if (!target) throw new Error('Target is required');
    if (!this.validateTarget(target)) throw new Error('Invalid target format');

    console.log(`[NmapProvider] Initiating real scan against target: ${target}...`);
    
    return new Promise((resolve, reject) => {
      // Unprivileged TCP connect scan (-sT), fast mode (-F), grepable output (-oG -)
      const nmapProcess = spawn('nmap', ['-sT', '-F', '-oG', '-', target]);
      const findings: any[] = [];
      const rl = readline.createInterface({ input: nmapProcess.stdout });

      rl.on('line', (line) => {
        // Send raw output for AI Feed stream
        this.eventBus.publish({
          type: OrionEventType.FINDING_REPORTED,
          timestamp: new Date(),
          source: this.id,
          payload: { target, log: line }
        });

        // Parse grepable output for actual findings
        if (line.includes('Ports:')) {
          const portsMatch = line.match(/Ports: (.*)/);
          if (portsMatch && portsMatch[1]) {
            const portsData = portsMatch[1].split(', ');
            for (const p of portsData) {
              const [port, state, protocol, owner, service, rpc, version] = p.split('/');
              if (state === 'open') {
                findings.push({ port, service, version });
                
                this.eventBus.publish({
                  type: OrionEventType.ASSET_DISCOVERED,
                  timestamp: new Date(),
                  source: this.id,
                  payload: {
                    target,
                    port,
                    service,
                    version
                  }
                });
              }
            }
          }
        }
      });

      nmapProcess.stderr.on('data', (data) => {
        console.error(`[NmapProvider] Error: ${data.toString()}`);
      });

      nmapProcess.on('close', (code) => {
        if (code !== 0) {
          reject(new Error(`nmap exited with code ${code}`));
        } else {
          console.log(`[NmapProvider] Scan complete. Found ${findings.length} open ports.`);
          resolve({ status: 'success', target, findings });
        }
      });
    });
  }
}
