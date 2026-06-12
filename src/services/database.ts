import * as SQLite from 'expo-sqlite';

export interface Product {
  id: number;
  barcode: string;
  name: string;
  purchasePrice: number;
  stockQuantity: number;
  warehouse: string;
  createdAt: string;
  updatedAt: string;
}

export type NewProduct = Omit<Product, 'id' | 'createdAt' | 'updatedAt'>;

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('barkod_stok.db');
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      barcode TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      purchasePrice REAL NOT NULL DEFAULT 0,
      stockQuantity INTEGER NOT NULL DEFAULT 0,
      warehouse TEXT NOT NULL DEFAULT '',
      createdAt TEXT NOT NULL DEFAULT (datetime('now','localtime')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now','localtime'))
    );
  `);
  return db;
}

export async function addProduct(product: NewProduct): Promise<Product> {
  const database = await getDatabase();
  const now = new Date().toISOString();
  const result = await database.runAsync(
    `INSERT INTO products (barcode, name, purchasePrice, stockQuantity, warehouse, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [product.barcode, product.name, product.purchasePrice, product.stockQuantity, product.warehouse, now, now]
  );
  return {
    ...product,
    id: result.lastInsertRowId,
    createdAt: now,
    updatedAt: now,
  };
}

export async function getProductByBarcode(barcode: string): Promise<Product | null> {
  const database = await getDatabase();
  const result = await database.getFirstAsync<Product>(
    'SELECT * FROM products WHERE barcode = ?',
    [barcode]
  );
  return result ?? null;
}

export async function getAllProducts(): Promise<Product[]> {
  const database = await getDatabase();
  return database.getAllAsync<Product>('SELECT * FROM products ORDER BY updatedAt DESC');
}

export async function searchProducts(query: string): Promise<Product[]> {
  const database = await getDatabase();
  const searchTerm = `%${query}%`;
  return database.getAllAsync<Product>(
    'SELECT * FROM products WHERE name LIKE ? OR barcode LIKE ? OR warehouse LIKE ? ORDER BY updatedAt DESC',
    [searchTerm, searchTerm, searchTerm]
  );
}

export async function updateProduct(id: number, product: Partial<NewProduct>): Promise<void> {
  const database = await getDatabase();
  const fields: string[] = [];
  const values: (string | number)[] = [];

  if (product.barcode !== undefined) {
    fields.push('barcode = ?');
    values.push(product.barcode);
  }
  if (product.name !== undefined) {
    fields.push('name = ?');
    values.push(product.name);
  }
  if (product.purchasePrice !== undefined) {
    fields.push('purchasePrice = ?');
    values.push(product.purchasePrice);
  }
  if (product.stockQuantity !== undefined) {
    fields.push('stockQuantity = ?');
    values.push(product.stockQuantity);
  }
  if (product.warehouse !== undefined) {
    fields.push('warehouse = ?');
    values.push(product.warehouse);
  }

  if (fields.length === 0) return;

  fields.push("updatedAt = datetime('now','localtime')");
  values.push(id);

  await database.runAsync(
    `UPDATE products SET ${fields.join(', ')} WHERE id = ?`,
    values
  );
}

export async function deleteProduct(id: number): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM products WHERE id = ?', [id]);
}
