import { getDatabase } from '../database';
import type { Report } from '../schema';

export async function getAllReports(): Promise<Report[]> {
  const db = getDatabase();
  return db.getAllAsync<Report>('SELECT * FROM reports ORDER BY createdAt DESC');
}

export async function getReportsByProjectId(projectId: number): Promise<Report[]> {
  const db = getDatabase();
  return db.getAllAsync<Report>('SELECT * FROM reports WHERE projectId = ? ORDER BY createdAt DESC', projectId);
}

export async function createReport(data: Omit<Report, 'id'>): Promise<void> {
  const db = getDatabase();
  await db.runAsync(
    'INSERT INTO reports (projectId, title, reportType, summary, createdAt) VALUES (?, ?, ?, ?, ?)',
    data.projectId,
    data.title,
    data.reportType,
    data.summary,
    data.createdAt
  );
}
