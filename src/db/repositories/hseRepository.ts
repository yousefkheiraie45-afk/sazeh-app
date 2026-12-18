import { getDatabase } from '../database';
import type { HseIncident } from '../schema';

export async function getAllIncidents(): Promise<HseIncident[]> {
  const db = getDatabase();
  return db.getAllAsync<HseIncident>('SELECT * FROM hse_incidents ORDER BY date DESC');
}

export async function getIncidentsByProjectId(projectId: number): Promise<HseIncident[]> {
  const db = getDatabase();
  return db.getAllAsync<HseIncident>('SELECT * FROM hse_incidents WHERE projectId = ? ORDER BY date DESC', projectId);
}

export async function createIncident(incident: Omit<HseIncident, 'id'>): Promise<number> {
  const db = getDatabase();
  const result = await db.runAsync(
    `INSERT INTO hse_incidents (projectId, type, description, date, severity, reportedBy, status)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    incident.projectId, incident.type, incident.description, incident.date,
    incident.severity, incident.reportedBy, incident.status
  );
  return result.lastInsertRowId;
}
