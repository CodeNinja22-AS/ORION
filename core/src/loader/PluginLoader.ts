import * as fs from 'fs';
import * as path from 'path';
import { IPlugin, PluginContext } from '../interfaces/IPlugin';
import { EventBus } from '../bus/EventBus';

export class PluginLoader {
  private plugins: Map<string, IPlugin> = new Map();
  private eventBus = EventBus.getInstance();

  /**
   * Dynamically loads a plugin from a given file path.
   */
  public async loadPlugin(pluginPath: string, context: PluginContext): Promise<void> {
    try {
      const pluginModule = await import(pluginPath);
      // Assume the default export is the plugin class/instance or an init function
      const PluginClass = pluginModule.default;
      
      if (!PluginClass) {
        throw new Error(`Plugin at ${pluginPath} must have a default export.`);
      }

      const plugin: IPlugin = new PluginClass();
      
      console.log(`[PluginLoader] Initializing plugin: ${plugin.name} v${plugin.version}`);
      
      await plugin.initialize(context);
      
      // Register event listeners declared by the plugin
      const supportedEvents = plugin.getSupportedEvents();
      for (const eventType of supportedEvents) {
        this.eventBus.subscribe(eventType, plugin.handleEvent.bind(plugin));
      }

      this.plugins.set(plugin.id, plugin);
      await plugin.start();
      
      console.log(`[PluginLoader] Plugin ${plugin.name} loaded successfully.`);
    } catch (error) {
      console.error(`[PluginLoader] Failed to load plugin at ${pluginPath}:`, error);
    }
  }

  public getLoadedPlugins(): IPlugin[] {
    return Array.from(this.plugins.values());
  }
}
