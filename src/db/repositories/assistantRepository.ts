import { getDatabase } from '../database';
import type { AssistantMessage } from '../schema';

export async function getAllMessages(): Promise<AssistantMessage[]> {
  const db = getDatabase();
  return db.getAllAsync<AssistantMessage>('SELECT * FROM assistant_messages ORDER BY timestamp');
}

export async function addMessage(message: Omit<AssistantMessage, 'id'>): Promise<number> {
  const db = getDatabase();
  const result = await db.runAsync(
    'INSERT INTO assistant_messages (role, content, timestamp) VALUES (?, ?, ?)',
    message.role, message.content, message.timestamp
  );
  return result.lastInsertRowId;
}
