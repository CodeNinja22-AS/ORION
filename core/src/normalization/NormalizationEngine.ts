import { EventBus } from '../bus/EventBus';
import { OrionEventType } from '../interfaces/IPlugin';

/**
 * Data Normalization Engine
 * Responsible for converting raw tool output into canonical O.R.I.O.N. models.
 */
export class NormalizationEngine {
  private eventBus: EventBus;

  constructor() {
    this.eventBus = EventBus.getInstance();
  }
  /**
   * Normalizes an external asset into the standard Asset format.
   * @param rawData The raw output from an integration.
   * @param sourceId The ID of the integration that produced it.
   */
  public normalizeAsset(rawData: any, sourceId: string): any {
    // Stub: In a full implementation, this uses strategy patterns or mapping schemas
    // specific to the `sourceId` to convert the raw data into a standard Asset object.
    console.log(`[NormalizationEngine] Normalizing asset from ${sourceId}`);
    const asset = {
      type: rawData.type || 'UNKNOWN',
      value: rawData.value || rawData.ip || rawData.domain,
      metadata: { originalData: rawData, source: sourceId }
    };

    this.eventBus.publish({
      type: OrionEventType.ASSET_DISCOVERED,
      payload: asset,
      timestamp: new Date(),
      source: `NormalizationEngine:${sourceId}`
    });

    return asset;
  }

  public normalizeFinding(rawData: any, sourceId: string): any {
    console.log(`[NormalizationEngine] Normalizing finding from ${sourceId}`);
    const finding = {
      title: rawData.title || 'Uncategorized Finding',
      severity: rawData.severity || 'INFO',
      description: rawData.description || 'No description provided.',
      sourceModule: sourceId
    };

    this.eventBus.publish({
      type: OrionEventType.FINDING_REPORTED,
      payload: finding,
      timestamp: new Date(),
      source: `NormalizationEngine:${sourceId}`
    });

    return finding;
  }
}
