import { getDatabase } from '../database';
import type { DesignAsset } from '../schema';

export async function getAllDesignAssets(): Promise<DesignAsset[]> {
  const db = getDatabase();
  return db.getAllAsync<DesignAsset>('SELECT * FROM design_assets ORDER BY uploadDate DESC');
}

export async function getDesignAssetsByProjectId(projectId: number): Promise<DesignAsset[]> {
  const db = getDatabase();
  return db.getAllAsync<DesignAsset>('SELECT * FROM design_assets WHERE projectId = ? ORDER BY uploadDate DESC', projectId);
}

export async function createDesignAsset(asset: Omit<DesignAsset, 'id'>): Promise<number> {
  const db = getDatabase();
  const result = await db.runAsync(
    `INSERT INTO design_assets (projectId, name, type, version, uploadDate, fileUrl, status)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    asset.projectId, asset.name, asset.type, asset.version,
    asset.uploadDate, asset.fileUrl, asset.status
  );
  return result.lastInsertRowId;
}
