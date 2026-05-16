import { Pool } from "pg";

// Reuse the pool across HMR / serverless lambda warm reuse.
const globalForPg = globalThis;

function makePool() {
  console.log(
    "[db] DATABASE_URL present?",
    Boolean(process.env.DATABASE_URL),
    "length:",
    process.env.DATABASE_URL?.length ?? 0
  );
  if (!process.env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL environment variable is not set. Configure it to a Postgres connection string."
    );
  }
  return new Pool({
    connectionString: process.env.DATABASE_URL,
    // Most managed Postgres providers (Neon, Supabase, Vercel, Railway) require SSL.
    // Set PGSSL=false locally if your DB doesn't use SSL.
    ssl:
      process.env.PGSSL === "false"
        ? false
        : { rejectUnauthorized: false },
  });
}

const pool = globalForPg.__pgPool ?? makePool();
if (process.env.NODE_ENV !== "production") {
  globalForPg.__pgPool = pool;
}

let schemaReady;
async function ensureSchema() {
  if (schemaReady) return schemaReady;
  schemaReady = (async () => {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS forms (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        description TEXT,
        fields JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS form_responses (
        id SERIAL PRIMARY KEY,
        form_id INTEGER REFERENCES forms(id) ON DELETE CASCADE,
        response_data JSONB NOT NULL,
        submitted_at TIMESTAMP DEFAULT NOW()
      )
    `);
  })();
  return schemaReady;
}

/**
 * Run a parameterized query against Postgres.
 * Use $1, $2, ... placeholders. Returns the standard pg result object
 * (use `.rows` for the row array, `.rowCount` for affected rows).
 */
export async function query(text, params) {
  await ensureSchema();
  return pool.query(text, params);
}

export { pool };
export default query;