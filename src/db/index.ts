import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { pool?: Pool };

function getPool() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  globalForDb.pool ??= new Pool({ connectionString: process.env.DATABASE_URL });
  return globalForDb.pool;
}

export const db = drizzle(getPool(), { schema });
export type Db = typeof db;
