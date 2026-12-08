import { fileURLToPath } from 'node:url';
import { drizzle } from 'drizzle-orm/mysql2';
import { migrate } from 'drizzle-orm/mysql2/migrator';
import mysql from 'mysql2/promise';
import { dbConfig } from '../config.js';
import * as schema from './schema.js';

const pool = mysql.createPool({
  ...dbConfig(),
  connectionLimit: 5,
  // Snowflakes do Discord não cabem em um number do JS
  supportBigNumbers: true,
  bigNumberStrings: true,
});

export const db = drizzle(pool, { schema, mode: 'default' });

// Mesmo caminho relativo a partir de src/db e de dist/db
const MIGRATIONS_DIR = fileURLToPath(new URL('../../drizzle', import.meta.url));

export async function runMigrations(): Promise<void> {
  await migrate(db, { migrationsFolder: MIGRATIONS_DIR });
}

export async function closeDb(): Promise<void> {
  await pool.end();
}
