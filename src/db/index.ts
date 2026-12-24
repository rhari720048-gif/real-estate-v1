import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

type DbInstance = NodePgDatabase<typeof schema>;

const globalForPg = globalThis as unknown as {
  pgPool: Pool | undefined;
  drizzleDb: DbInstance | undefined;
};

function getPool(): Pool {
  if (!globalForPg.pgPool) {
    const raw = process.env.DATABASE_URL?.trim().replace(/^["']|["']$/g, "");
    if (!raw) {
      throw new Error("DATABASE_URL environment variable is not set.");
    }
    globalForPg.pgPool = new Pool({
      connectionString: raw,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
      ssl: { rejectUnauthorized: false },
    });
  }
  return globalForPg.pgPool;
}

function getDb(): DbInstance {
  if (!globalForPg.drizzleDb) {
    globalForPg.drizzleDb = drizzle(getPool(), { schema });
  }
  return globalForPg.drizzleDb;
}

export const pool = new Proxy({} as Pool, {
  get(_target, prop, receiver) {
    const instance = getPool();
    const value = Reflect.get(instance, prop, receiver);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

export const db = new Proxy({} as DbInstance, {
  get(_target, prop, receiver) {
    const instance = getDb();
    const value = Reflect.get(instance, prop, receiver);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});
