import { IPlugin, PluginContext, OrionEvent } from './interfaces/IPlugin';
import { ApiServer } from './api/ApiServer';
import { ExecutionEngine } from './execution/ExecutionEngine';
import { logger } from './utils/Logger';
import { EventBus } from './bus/EventBus';

class OrionCore {
  private plugins: Map<string, IPlugin> = new Map();
  private api: ApiServer;
  private eventBus: EventBus;

  constructor() {
    logger.info('O.R.I.O.N. Core Engine Initializing...');
    this.api = new ApiServer();
    this.eventBus = EventBus.getInstance();
    
    // Initialize Execution Engine
    ExecutionEngine.getInstance();
  }

  public async start() {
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
