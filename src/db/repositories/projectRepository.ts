import { getDatabase } from '../database';
import type { Project, Phase, Task } from '../schema';

export async function getAllProjects(): Promise<Project[]> {
  const db = getDatabase();
  return db.getAllAsync<Project>('SELECT * FROM projects ORDER BY id');
}

export async function getProjectById(id: number): Promise<Project | null> {
  const db = getDatabase();
  const result = await db.getFirstAsync<Project>('SELECT * FROM projects WHERE id = ?', id);
  return result;
}

export async function getPhasesByProjectId(projectId: number): Promise<Phase[]> {
  const db = getDatabase();
  return db.getAllAsync<Phase>('SELECT * FROM phases WHERE projectId = ? ORDER BY "order"', projectId);
}

export async function getTasksByProjectId(projectId: number): Promise<Task[]> {
  const db = getDatabase();
  return db.getAllAsync<Task>('SELECT * FROM tasks WHERE projectId = ? ORDER BY startDate', projectId);
}

export async function createProject(project: Omit<Project, 'id'>): Promise<number> {
  const db = getDatabase();
  const result = await db.runAsync(
    `INSERT INTO projects (name, address, clientName, startDate, endDate, budget, spent, progress, status, floors, area)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    project.name, project.address, project.clientName, project.startDate, project.endDate,
    project.budget, project.spent, project.progress, project.status, project.floors, project.area
  );
  return result.lastInsertRowId;
}

export async function updateProject(id: number, updates: Partial<Project>): Promise<void> {
  const db = getDatabase();
  const fields = Object.keys(updates).map(k => `${k} = ?`).join(', ');
  const values = Object.values(updates);
  await db.runAsync(`UPDATE projects SET ${fields} WHERE id = ?`, ...values, id);
}
