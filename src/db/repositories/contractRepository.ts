import { getDatabase } from '../database';
import type { Contract } from '../schema';

export async function getAllContracts(): Promise<Contract[]> {
  const db = getDatabase();
  return db.getAllAsync<Contract>('SELECT * FROM contracts ORDER BY startDate DESC');
}

export async function getContractsByProjectId(projectId: number): Promise<Contract[]> {
  const db = getDatabase();
  return db.getAllAsync<Contract>('SELECT * FROM contracts WHERE projectId = ? ORDER BY startDate DESC', projectId);
}

export async function createContract(contract: Omit<Contract, 'id'>): Promise<number> {
  const db = getDatabase();
  const result = await db.runAsync(
    `INSERT INTO contracts (projectId, title, contractorName, amount, startDate, endDate, status, description)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    contract.projectId, contract.title, contract.contractorName, contract.amount,
    contract.startDate, contract.endDate, contract.status, contract.description
  );
  return result.lastInsertRowId;
}
