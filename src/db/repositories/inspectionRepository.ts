import { getDatabase } from '../database';
import type { Inspection } from '../schema';

export async function getAllInspections(): Promise<Inspection[]> {
  const db = getDatabase();
  return db.getAllAsync<Inspection>('SELECT * FROM inspections ORDER BY date DESC');
}

export async function getInspectionsByProjectId(projectId: number): Promise<Inspection[]> {
  const db = getDatabase();
  return db.getAllAsync<Inspection>('SELECT * FROM inspections WHERE projectId = ? ORDER BY date DESC', projectId);
}

export async function createInspection(inspection: Omit<Inspection, 'id'>): Promise<number> {
  const db = getDatabase();
  const result = await db.runAsync(
    `INSERT INTO inspections (projectId, type, inspectorName, date, result, status, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    inspection.projectId, inspection.type, inspection.inspectorName, inspection.date,
    inspection.result, inspection.status, inspection.notes
  );
  return result.lastInsertRowId;
}
