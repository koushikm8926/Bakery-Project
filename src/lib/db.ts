import "server-only";
import { Pool, type PoolClient, type QueryResultRow } from "pg";
import { attachDatabasePool } from "@vercel/functions";

// One pool per server instance, created on first use so builds without a
// database URL don't crash at import time.
let pool: Pool | undefined;

export function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is not set");
    // Lambda freezes between requests, which can silently kill open connections.
    // The limits make a dead one fail fast instead of hanging the page.
    pool = new Pool({
      connectionString,
      max: 5,
      keepAlive: true,
      connectionTimeoutMillis: 10_000,
      idleTimeoutMillis: 5_000,
      query_timeout: 10_000,
    });
    // An idle connection dropped by the database must not crash the server.
    pool.on("error", (err) => console.error("Idle database connection failed", err));
    attachDatabasePool(pool);
  }
  return pool;
}

const isConnectionError = (err: unknown) =>
  err instanceof Error && /timeout|connection terminated|ECONNRESET|EPIPE|ETIMEDOUT/i.test(err.message);

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<T[]> {
  try {
    return (await getPool().query<T>(text, params)).rows;
  } catch (err) {
    // Reads are safe to repeat on a fresh connection; writes are not.
    if (!/^\s*select\b/i.test(text) || !isConnectionError(err)) throw err;
    return (await getPool().query<T>(text, params)).rows;
  }
}

export async function queryOne<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}

/** Runs `fn` inside a transaction; rolls back if it throws. */
export async function transaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  let broken: Error | undefined;
  try {
    await client.query("begin");
    const result = await fn(client);
    await client.query("commit");
    return result;
  } catch (err) {
    // If even the rollback fails, the connection is unusable: drop it.
    await client.query("rollback").catch((e: Error) => (broken = e));
    throw err;
  } finally {
    client.release(broken);
  }
}
