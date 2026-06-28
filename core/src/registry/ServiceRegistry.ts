export class ServiceRegistry {
  private static instance: ServiceRegistry;
  private services: Map<string, any> = new Map();

  private constructor() {}

  public static getInstance(): ServiceRegistry {
    if (!ServiceRegistry.instance) {
      ServiceRegistry.instance = new ServiceRegistry();
    }
    return ServiceRegistry.instance;
  }

  /**
   * Register a service instance.
   * @param name The unique name of the service.
   * @param serviceInstance The instantiated service.
   */
  public register<T>(name: string, serviceInstance: T): void {
    if (this.services.has(name)) {
      throw new Error(`Service ${name} is already registered.`);
    }
    this.services.set(name, serviceInstance);
    console.log(`[ServiceRegistry] Registered service: ${name}`);
  }

  /**
   * Resolve a service by name.
   * @param name The name of the service.
   */
  public resolve<T>(name: string): T {
    const service = this.services.get(name);
    if (!service) {
      throw new Error(`Service ${name} not found in registry.`);
    }
    return service as T;
  }

  public get<T>(name: string): T | undefined {
    return this.services.get(name);
  }

  public getAllPlugins(): any[] {
    return Array.from(this.services.values());
  }
}
