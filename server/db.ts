/**
 * UCA Universal App — Neon PostgreSQL Serverless Connection Interface
 *
 * Leverages @neondatabase/serverless pooling architecture
 * to prevent connection leaks under variable mobile traffic loads.
 */

import { Pool, type QueryResult, type QueryResultRow } from "@neondatabase/serverless";
import dotenv from "dotenv";

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,                          // Maximum concurrent clients in the pool
  idleTimeoutMillis: 30_000,         // Close idle clients after 30 s
  connectionTimeoutMillis: 10_000,   // Fail fast if connection cannot be established
});

// Immediately throw on missing connection string so deployments don't silently fail
if (!process.env.DATABASE_URL) {
  throw new Error(
    "[db] FATAL: DATABASE_URL environment variable is not set. " +
    "Please provide a valid Neon PostgreSQL connection string."
  );
}

/**
 * Execute a single SQL query using the Neon serverless pool.
 *
 * Pure-pooling design ensures each invocation pulls a short-lived connection,
 * executes the query, and immediately returns it to the pool — this is the
 * recommended pattern for serverless / edge environments.
 *
 * @example
 *   const { rows } = await db.query("SELECT * FROM users WHERE id = $1", [userId]);
 */
async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[],
): Promise<QueryResult<T>> {
  const client = await pool.connect();
  try {
    const result = await client.query<T>(text, params);
    return result;
  } finally {
    client.release();
  }
}

/**
 * Execute a callback inside a single transaction.
 * The client is automatically released — whether the transaction commits or rolls back.
 */
async function transaction<T>(
  fn: (client: import("@neondatabase/serverless").PoolClient) => Promise<T>,
): Promise<T> {
  const client = await pool.connect();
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

/**
 * Health-check helper — returns `true` when a simple "SELECT 1" succeeds.
 */
async function ping(): Promise<boolean> {
  try {
    await query("SELECT 1");
    return true;
  } catch {
    return false;
  }
}

/**
 * Graceful shutdown — drains the pool so the process can exit cleanly.
 * Call this during server shutdown (SIGTERM / SIGINT).
 */
async function close(): Promise<void> {
  await pool.end();
}

export default {
  query,
  transaction,
  ping,
  close,
};