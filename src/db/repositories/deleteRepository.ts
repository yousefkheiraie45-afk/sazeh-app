import { getDatabase } from '../database';

// Table names are allow-listed so a bad value can never reach the SQL string
const TABLES = new Set(['budget_items', 'team_members', 'contracts', 'hse_incidents', 'permits', 'design_assets', 'structural_items', 'reports']);
export async function deleteRow(table: string, id: number): Promise<void> {
  if (!TABLES.has(table) || !Number.isInteger(id)) throw new Error('INVALID');
  await getDatabase().runAsync(`DELETE FROM ${table} WHERE id = ?`, id);
}
