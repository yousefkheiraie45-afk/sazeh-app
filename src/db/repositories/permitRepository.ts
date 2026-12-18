import { getDatabase } from '../database';
import type { Permit } from '../schema';

export async function getAllPermits(): Promise<Permit[]> {
  const db = getDatabase();
  return db.getAllAsync<Permit>('SELECT * FROM permits ORDER BY issueDate DESC');
}

export async function getPermitsByProjectId(projectId: number): Promise<Permit[]> {
  const db = getDatabase();
  return db.getAllAsync<Permit>('SELECT * FROM permits WHERE projectId = ? ORDER BY issueDate DESC', projectId);
}

export async function createPermit(permit: Omit<Permit, 'id'>): Promise<number> {
  const db = getDatabase();
  const result = await db.runAsync(
    `INSERT INTO permits (projectId, type, authority, permitNumber, issueDate, expiryDate, status)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    permit.projectId, permit.type, permit.authority, permit.permitNumber,
    permit.issueDate, permit.expiryDate, permit.status
  );
  return result.lastInsertRowId;
}
