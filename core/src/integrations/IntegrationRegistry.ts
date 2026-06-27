import { IIntegration } from './IIntegration';

export class IntegrationRegistry {
  private integrations: Map<string, IIntegration> = new Map();

  public register(integration: IIntegration): void {
    if (this.integrations.has(integration.id)) {
      console.warn(`[IntegrationRegistry] Integration ${integration.id} is already registered. Overwriting.`);
    }
    this.integrations.set(integration.id, integration);
    console.log(`[IntegrationRegistry] Registered integration: ${integration.name} (${integration.type})`);
  }

  public getIntegration(id: string): IIntegration | undefined {
    return this.integrations.get(id);
  }

  public getAll(): IIntegration[] {
    return Array.from(this.integrations.values());
  }

  public async runHealthChecks(): Promise<Record<string, boolean>> {
    const results: Record<string, boolean> = {};
    for (const [id, integration] of this.integrations) {
      try {
        results[id] = await integration.healthCheck();
      } catch (e) {
        results[id] = false;
      }
    }
    return results;
  }
}
