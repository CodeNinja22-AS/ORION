export interface PluginContext {
  workspaceId?: string;
  config: Record<string, any>;
}

export interface OrionEvent {
  type: string;
  payload: any;
  timestamp: Date;
  source: string;
}

export interface IPlugin {
  id: string;
  name: string;
  version: string;
  type: 'DISCOVERY' | 'ASSESSMENT' | 'REPORTING' | 'INTELLIGENCE';
  
  initialize(context: PluginContext): Promise<void>;
  start(): Promise<void>;
  stop(): Promise<void>;

  getSupportedEvents(): string[];
  handleEvent(event: OrionEvent): Promise<void>;
}
