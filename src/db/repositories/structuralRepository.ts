import { getDatabase } from '../database';
import type { StructuralItem } from '../schema';

export async function getAllStructuralItems(): Promise<StructuralItem[]> {
  const db = getDatabase();
  return db.getAllAsync<StructuralItem>('SELECT * FROM structural_items ORDER BY createdAt DESC');
}

export async function getStructuralItemsByProjectId(projectId: number): Promise<StructuralItem[]> {
  const db = getDatabase();
  return db.getAllAsync<StructuralItem>('SELECT * FROM structural_items WHERE projectId = ? ORDER BY createdAt DESC', projectId);
}

export async function createStructuralItem(data: Omit<StructuralItem, 'id'>): Promise<void> {
  const db = getDatabase();
  await db.runAsync(
    'INSERT INTO structural_items (projectId, title, materialType, progressPercent, status, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
    data.projectId,
    data.title,
    data.materialType,
    data.progressPercent,
    data.status,
    data.createdAt
  );
}
