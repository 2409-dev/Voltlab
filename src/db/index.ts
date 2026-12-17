import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { drizzle, type BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';

const dbFilePath = path.join(process.cwd(), 'data', 'voltlab.db');

function createDb(): { sqlite: Database.Database; db: BetterSQLite3Database<typeof schema> } {
  fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });
  const sqlite = new Database(dbFilePath);
  sqlite.pragma('journal_mode = WAL');
  sqlite.pragma('foreign_keys = ON');
  const db = drizzle(sqlite, { schema });
  return { sqlite, db };
}

const globalForDb = globalThis as unknown as {
  __voltlabDb?: BetterSQLite3Database<typeof schema>;
  __voltlabSqlite?: Database.Database;
};

const instance = globalForDb.__voltlabDb && globalForDb.__voltlabSqlite
  ? { db: globalForDb.__voltlabDb, sqlite: globalForDb.__voltlabSqlite }
  : createDb();

if (process.env.NODE_ENV !== 'production') {
  globalForDb.__voltlabDb = instance.db;
  globalForDb.__voltlabSqlite = instance.sqlite;
}

export const db = instance.db;
export const sqlite = instance.sqlite;
