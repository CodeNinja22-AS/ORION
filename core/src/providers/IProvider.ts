import { Capability } from '../capabilities/CapabilityRegistry';

export interface ProviderMetadata {
  id: string;
  displayName: string;
  version: string;
  description: string;
  author: string;
  priority: number; // 1 (highest) to 100 (lowest)
}

export interface ProviderStats {
  executionCount: number;
  failureCount: number;
  averageRuntimeMs: number;
}

export interface IProvider {
  metadata: ProviderMetadata;
  capabilities: Capability[];
  stats: ProviderStats;
  status: 'ACTIVE' | 'DISABLED' | 'UNAVAILABLE';
  
  initialize(): Promise<void>;
  healthCheck(): Promise<boolean>;
  validateConfig(config: Record<string, any>): boolean;
  execute(context: Record<string, any>): Promise<any>;
  cancel(): Promise<void>;
  cleanup(): Promise<void>;
}
