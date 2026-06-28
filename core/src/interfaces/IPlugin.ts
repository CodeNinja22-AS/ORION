export interface PluginContext {
  workspaceId?: string;
  config: Record<string, any>;
}

export enum OrionEventType {
  SYSTEM_READY = 'SYSTEM_READY',
  SYSTEM_SHUTDOWN = 'SYSTEM_SHUTDOWN',
  TASK_QUEUED = 'TASK_QUEUED',
  TASK_COMPLETED = 'TASK_COMPLETED',
  TASK_FAILED = 'TASK_FAILED',
  ASSET_DISCOVERED = 'ASSET_DISCOVERED',
  FINDING_REPORTED = 'FINDING_REPORTED',
  MITRE_MAPPING_COMPLETE = 'MITRE_MAPPING_COMPLETE',
  EXPLOIT_RECOMMENDATIONS_READY = 'EXPLOIT_RECOMMENDATIONS_READY'
}

export interface OrionEvent {
  type: OrionEventType | string;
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
