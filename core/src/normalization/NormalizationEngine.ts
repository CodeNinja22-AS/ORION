/**
 * Data Normalization Engine
 * Responsible for converting raw tool output into canonical O.R.I.O.N. models.
 */
export class NormalizationEngine {
  
  /**
   * Normalizes an external asset into the standard Asset format.
   * @param rawData The raw output from an integration.
   * @param sourceId The ID of the integration that produced it.
   */
  public normalizeAsset(rawData: any, sourceId: string): any {
    // Stub: In a full implementation, this uses strategy patterns or mapping schemas
    // specific to the `sourceId` to convert the raw data into a standard Asset object.
    console.log(`[NormalizationEngine] Normalizing asset from ${sourceId}`);
    return {
      type: rawData.type || 'UNKNOWN',
      value: rawData.value || rawData.ip || rawData.domain,
      metadata: { originalData: rawData, source: sourceId }
    };
  }

  public normalizeFinding(rawData: any, sourceId: string): any {
    console.log(`[NormalizationEngine] Normalizing finding from ${sourceId}`);
    return {
      title: rawData.title || 'Uncategorized Finding',
      severity: rawData.severity || 'INFO',
      description: rawData.description || 'No description provided.',
      sourceModule: sourceId
    };
  }
}
