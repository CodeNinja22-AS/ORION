import { NmapIntegration } from './integrations/nmap/NmapIntegration';
import { NormalizationEngine } from './normalization/NormalizationEngine';
import { EventBus } from './bus/EventBus';
import { ServiceRegistry } from './registry/ServiceRegistry';
// import { PrismaClient } from '@prisma/client'; // Commented out until we generate the client

async function runVerticalSlice() {
  console.log('--- Starting O.R.I.O.N. Vertical Slice ---\n');

  // 1. Setup Services
  const registry = ServiceRegistry.getInstance();
  const eventBus = EventBus.getInstance();
  const normalizer = new NormalizationEngine();
  
  registry.register('EventBus', eventBus);
  registry.register('NormalizationEngine', normalizer);
  // registry.register('Database', new PrismaClient());

  // 2. Setup Event Listener
  eventBus.subscribe('ASSET_DISCOVERED', (event) => {
    console.log(`\n[EventBus] -> Received ASSET_DISCOVERED Event!`);
    console.log(JSON.stringify(event.payload, null, 2));
  });

  // 3. Initialize Integration
  const nmap = new NmapIntegration();
  const context = { workspaceId: 'ws-demo-001', config: {} };
  
  await nmap.initialize(context);
  
  const isHealthy = await nmap.healthCheck();
  if (!isHealthy) {
    console.log('Aborting: Nmap not available.');
    return;
  }

  // 4. Configure & Execute
  const config = { target: 'localhost' }; // Scanning localhost for the vertical slice test
  if (!nmap.validateConfig(config)) return;

  const result = await nmap.execute();
  
  if (result.status === 'SUCCESS') {
    console.log(`\n[Execution] Scan completed in ${result.executionTimeMs}ms.`);
    
    // 5. Normalize Result
    const normalizedAsset = normalizer.normalizeAsset(result.rawData, nmap.id);
    
    // 6. Store Data (Mocked for now until Prisma is ready)
    console.log('[Database] Saving normalized asset to PostgreSQL...');

    // 7. Publish Event
    eventBus.publish({
      type: 'ASSET_DISCOVERED',
      source: nmap.id,
      timestamp: new Date(),
      payload: normalizedAsset
    });
  } else {
    console.error('Integration failed:', result.error);
  }
}

// Execute the slice
runVerticalSlice().catch(console.error);
