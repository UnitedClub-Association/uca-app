/**
 * UCA Universal App — Neon PostgreSQL Serverless Connection Interface
 *
 * Lives under /server/src so the physical backend foundation architecture
 * is clearly separated from the client-side root src/.
 *
 * Graceful fallback: if DATABASE_URL is missing or empty the module
 * exports a mock query handler so the server can still bind to its port
 * without crashing.
 */

import { Pool, type QueryResult, type QueryResultRow } from "@neondatabase/serverless";
import dotenv from "dotenv";

dotenv.config();

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface DbClient {
  query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ): Promise<QueryResult<T>>;

  transaction<T>(
  fn: (client: import("@neondatabase/serverless").PoolClient) => Promise<T>,
  ): Promise<T>;

  ping(): Promise<boolean>;

  close(): Promise<void>;
}

// ---------------------------------------------------------------------------
// Pool initialisation — fail softly when DATABASE_URL is absent
// ---------------------------------------------------------------------------

let pool: Pool | null = null;
let isMock = false;

try {
  if (!process.env.DATABASE_URL || process.env.DATABASE_URL.trim() === "") {
    throw new Error("DATABASE_URL not configured — using mock query handler");
  }

  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 20,                          // Maximum concurrent clients in the pool
    idleTimeoutMillis: 30_000,         // Close idle clients after 30 s
    connectionTimeoutMillis: 10_000,   // Fail fast if connection cannot be established
  });
} catch {
  console.warn(
    "[db] DATABASE_URL missing or invalid — server will use a mock query handler. " +
    "Real queries will fail at runtime.",
  );
  isMock = true;
}

// ---------------------------------------------------------------------------
// Real implementation (pool available)
// ---------------------------------------------------------------------------

async function realQuery<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[],
): Promise<QueryResult<T>> {
  const client = await pool!.connect();
  try {
    const result = await client.query<T>(text, params);
    return result;
  } finally {
    client.release();
  }
}

async function realTransaction<T>(
  fn: (client: import("@neondatabase/serverless").PoolClient) => Promise<T>,
): Promise<T> {
  const client = await pool!.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function realPing(): Promise<boolean> {
  try {
    await realQuery("SELECT 1");
    return true;
  } catch {
    return false;
  }
}

async function realClose(): Promise<void> {
  await pool!.end();
}

// ---------------------------------------------------------------------------
// Mock implementation (no pool — server still starts)
// ---------------------------------------------------------------------------

async function mockQuery<T extends QueryResultRow = QueryResultRow>(
  _text: string,
  _params?: unknown[],
): Promise<QueryResult<T>> {
  throw new Error(
    "[db] Cannot execute query: DATABASE_URL was not configured at startup.",
  );
}

async function mockTransaction<T>(
  _fn: (client: import("@neondatabase/serverless").PoolClient) => Promise<T>,
): Promise<T> {
  throw new Error(
    "[db] Cannot start transaction: DATABASE_URL was not configured at startup.",
  );
}

async function mockPing(): Promise<boolean> {
  return false;
}

async function mockClose(): Promise<void> {
  // No-op — nothing to drain
}

// ---------------------------------------------------------------------------
// Exported interface — same shape whether real or mock
// ---------------------------------------------------------------------------

const db: DbClient = isMock
  ? {
      query: mockQuery,
      transaction: mockTransaction,
      ping: mockPing,
      close: mockClose,
    }
  : {
      query: realQuery,
      transaction: realTransaction,
      ping: realPing,
      close: realClose,
    };

export default db;