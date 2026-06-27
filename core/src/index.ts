import { IPlugin, PluginContext, OrionEvent } from './interfaces/IPlugin';

class OrionCore {
  private plugins: Map<string, IPlugin> = new Map();

  constructor() {
    console.log('O.R.I.O.N. Core Engine Initializing...');
  }

  public async registerPlugin(plugin: IPlugin, context: PluginContext) {
    console.log(`Registering plugin: ${plugin.name} (${plugin.version})`);
    await plugin.initialize(context);
    this.plugins.set(plugin.id, plugin);
    await plugin.start();
  }

  // Placeholder for the Event Bus Publisher
  public publishEvent(event: OrionEvent) {
    console.log(`[EVENT BUS] Dispatched ${event.type} from ${event.source}`);
    // Route to subscribed plugins...
  }
}

export default OrionCore;

// Bootstrap
if (require.main === module) {
  const core = new OrionCore();
  console.log('O.R.I.O.N. Core is running.');
}
