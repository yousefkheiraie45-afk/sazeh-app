import { getDatabase } from '../database';
import type { BudgetItem } from '../schema';

export async function getAllBudgetItems(): Promise<BudgetItem[]> {
  const db = getDatabase();
  return db.getAllAsync<BudgetItem>('SELECT * FROM budget_items ORDER BY category');
}

export async function getBudgetByProjectId(projectId: number): Promise<BudgetItem[]> {
  const db = getDatabase();
  return db.getAllAsync<BudgetItem>('SELECT * FROM budget_items WHERE projectId = ? ORDER BY category', projectId);
}

export async function createBudgetItem(item: Omit<BudgetItem, 'id'>): Promise<number> {
  const db = getDatabase();
  const result = await db.runAsync(
    `INSERT INTO budget_items (projectId, category, planned, actual, description)
     VALUES (?, ?, ?, ?, ?)`,
    item.projectId, item.category, item.planned, item.actual, item.description
  );
  return result.lastInsertRowId;
}
