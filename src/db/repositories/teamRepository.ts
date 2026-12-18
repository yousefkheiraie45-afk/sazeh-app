import { getDatabase } from '../database';
import type { TeamMember } from '../schema';

export async function getAllTeamMembers(): Promise<TeamMember[]> {
  const db = getDatabase();
  return db.getAllAsync<TeamMember>('SELECT * FROM team_members ORDER BY name');
}

export async function getTeamByProjectId(projectId: number): Promise<TeamMember[]> {
  const db = getDatabase();
  return db.getAllAsync<TeamMember>('SELECT * FROM team_members WHERE projectId = ? ORDER BY role', projectId);
}

export async function createTeamMember(member: Omit<TeamMember, 'id'>): Promise<number> {
  const db = getDatabase();
  const result = await db.runAsync(
    `INSERT INTO team_members (name, role, phone, projectId, salary, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    member.name, member.role, member.phone, member.projectId, member.salary, member.status
  );
  return result.lastInsertRowId;
}
