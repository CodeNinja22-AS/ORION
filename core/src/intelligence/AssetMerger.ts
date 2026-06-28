import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/Logger';

export class AssetMerger {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  /**
   * Evaluates a newly discovered asset against existing assets in the workspace
   * to find duplicates or establish relationships (e.g., Domain -> IP).
   */
  public async processNewAsset(workspaceId: string, assetData: any) {
    logger.info(`[AssetMerger] Processing new asset for workspace ${workspaceId}: ${assetData.value}`);

    // Check if exact asset already exists
    const existing = await this.prisma.asset.findFirst({
      where: {
        workspaceId,
        type: assetData.type,
        value: assetData.value
      }
    });

    if (existing) {
      logger.info(`[AssetMerger] Asset ${assetData.value} already exists. Updating lastSeen.`);
      await this.prisma.asset.update({
        where: { id: existing.id },
        data: {
          lastSeen: new Date(),
          metadata: (() => {
            let parsedExisting = {};
            try {
              if (existing.metadata && typeof existing.metadata === 'string') {
                parsedExisting = JSON.parse(existing.metadata);
              }
            } catch (e) {}
            let parsedNew = assetData.metadata || {};
            if (typeof parsedNew === 'string') {
              try { parsedNew = JSON.parse(parsedNew); } catch (e) { parsedNew = {}; }
            }
            return JSON.stringify({ ...parsedExisting, ...parsedNew });
          })()
        }
      });
      return existing;
    }

    // Create new asset
    const newAsset = await this.prisma.asset.create({
      data: {
        workspaceId,
        type: assetData.type,
        value: assetData.value,
        metadata: typeof assetData.metadata === 'object' ? JSON.stringify(assetData.metadata) : assetData.metadata || '{}'
      }
    });

    logger.info(`[AssetMerger] Created new asset ${newAsset.id} (${newAsset.value})`);
    
    // Future: implement relationship mapping (e.g. if type is DOMAIN, do a DNS lookup and map to IP Asset)
    
    return newAsset;
  }
}
