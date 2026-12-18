import { getDatabase } from '../database';
import type { Material, MaterialOrder } from '../schema';

export async function getAllMaterials(): Promise<Material[]> {
  const db = getDatabase();
  return db.getAllAsync<Material>('SELECT * FROM materials ORDER BY name');
}

export async function searchMaterials(query: string): Promise<Material[]> {
  const db = getDatabase();
  return db.getAllAsync<Material>(
    'SELECT * FROM materials WHERE name LIKE ? OR category LIKE ? ORDER BY name',
    `%${query}%`, `%${query}%`
  );
}

export async function createMaterial(material: Omit<Material, 'id'>): Promise<number> {
  const db = getDatabase();
  const result = await db.runAsync(
    `INSERT INTO materials (name, category, unit, price, stock, minStock, supplier)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    material.name, material.category, material.unit, material.price, material.stock, material.minStock, material.supplier
  );
  return result.lastInsertRowId;
}

export async function getMaterialOrders(): Promise<MaterialOrder[]> {
  const db = getDatabase();
  return db.getAllAsync<MaterialOrder>('SELECT * FROM material_orders ORDER BY orderDate DESC');
}

export async function createMaterialOrder(order: Omit<MaterialOrder, 'id'>): Promise<number> {
  const db = getDatabase();
  const result = await db.runAsync(
    `INSERT INTO material_orders (materialId, projectId, quantity, totalCost, orderDate, supplier, status)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    order.materialId, order.projectId, order.quantity, order.totalCost, order.orderDate, order.supplier, order.status
  );
  return result.lastInsertRowId;
}
