import { IPlugin, PluginContext, OrionEvent } from './interfaces/IPlugin';
import { ApiServer } from './api/ApiServer';
import { ExecutionEngine } from './execution/ExecutionEngine';
import { logger } from './utils/Logger';
import { EventBus } from './bus/EventBus';
import { ServiceRegistry } from './registry/ServiceRegistry';

// Providers
import { NmapProvider } from './providers/discovery/NmapProvider';
import { AmassProvider } from './providers/discovery/AmassProvider';
import { NucleiProvider } from './providers/web/NucleiProvider';
import { FfufProvider } from './providers/web/FfufProvider';

class OrionCore {
  private plugins: Map<string, IPlugin> = new Map();
  private api: ApiServer;
  private eventBus: EventBus;
  private executionEngine: ExecutionEngine;

  constructor() {
    logger.info('O.R.I.O.N. Core Engine Initializing...');
    this.api = new ApiServer();
    this.eventBus = EventBus.getInstance();
    
    // Initialize Execution Engine as a Plugin
    this.executionEngine = new ExecutionEngine();
  }

  public async start() {
    const registry = ServiceRegistry.getInstance();
    
    // 1. Register ExecutionEngine
    await this.registerPlugin(this.executionEngine, { config: {} });
    registry.register('ExecutionEngine', this.executionEngine);

    // 2. Register Providers
    const providers = [
      new NmapProvider(),
      new AmassProvider(),
      new NucleiProvider(),
      new FfufProvider()
    ];

    for (const provider of providers) {
      await this.registerPlugin(provider, { config: {} });
      registry.register(provider.id, provider);
    }

    // 3. Start API
    await this.api.start(3000);
    logger.info('O.R.I.O.N. Core is fully running.');
  }

  public async registerPlugin(plugin: IPlugin, context: PluginContext) {
    logger.info(`Registering plugin: ${plugin.name} (${plugin.version})`);
    await plugin.initialize(context);
    this.plugins.set(plugin.id, plugin);
    await plugin.start();
  }
}

export default OrionCore;

// Bootstrap
if (require.main === module) {
  const core = new OrionCore();
  core.start().catch((err) => {
    logger.error('Failed to start O.R.I.O.N. Core', err);
    process.exit(1);
  });
}
