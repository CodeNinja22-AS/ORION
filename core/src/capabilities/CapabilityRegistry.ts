export enum Capability {
  ASSET_DISCOVERY = 'ASSET_DISCOVERY',
  DNS_INTELLIGENCE = 'DNS_INTELLIGENCE',
  NETWORK_MAPPING = 'NETWORK_MAPPING',
  PORT_SERVICE_DISCOVERY = 'PORT_SERVICE_DISCOVERY',
  HTTP_ANALYSIS = 'HTTP_ANALYSIS',
  TECHNOLOGY_FINGERPRINTING = 'TECHNOLOGY_FINGERPRINTING',
  WEB_CONTENT_DISCOVERY = 'WEB_CONTENT_DISCOVERY',
  API_ANALYSIS = 'API_ANALYSIS',
  CERTIFICATE_INSPECTION = 'CERTIFICATE_INSPECTION',
  KNOWLEDGE_SEARCH = 'KNOWLEDGE_SEARCH',
  AI_ASSISTANCE = 'AI_ASSISTANCE'
}

export class CapabilityRegistry {
  private static instance: CapabilityRegistry;
  // Maps a Capability to an array of Provider IDs
  private capabilities: Map<Capability, string[]> = new Map();

  private constructor() {}

  public static getInstance(): CapabilityRegistry {
    if (!CapabilityRegistry.instance) {
      CapabilityRegistry.instance = new CapabilityRegistry();
    }
    return CapabilityRegistry.instance;
  }

  public registerProviderCapability(capability: Capability, providerId: string): void {
    const existing = this.capabilities.get(capability) || [];
    if (!existing.includes(providerId)) {
      existing.push(providerId);
      this.capabilities.set(capability, existing);
    }
    console.log(`[CapabilityRegistry] Mapped capability ${capability} -> Provider ${providerId}`);
  }

  public getProvidersForCapability(capability: Capability): string[] {
    return this.capabilities.get(capability) || [];
  }
}
