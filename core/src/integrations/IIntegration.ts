export interface IntegrationContext {
  workspaceId: string;
  config: Record<string, any>;
}

export interface IntegrationResult {
  status: 'SUCCESS' | 'FAILED' | 'PARTIAL';
  rawData: any;
  error?: string;
  executionTimeMs: number;
}

/**
 * Generic Integration Framework Interface.
 * All external tools, APIs, and AI models must implement this lifecycle.
 */
export interface IIntegration {
  id: string;
  name: string;
  version: string;
  type: 'CLI' | 'REST' | 'AI' | 'NATIVE' | 'FILE';
  
  initialize(context: IntegrationContext): Promise<void>;
  healthCheck(): Promise<boolean>;
  validateConfig(config: Record<string, any>): boolean;
  execute(): Promise<IntegrationResult>;
  cleanup(): Promise<void>;
}
