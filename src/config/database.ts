import { Pool } from 'pg';

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'taskdb',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
};

// Create a connection pool. A pool manages multiple client connections.
export const pool = new Pool({
  ...dbConfig,
  max: parseInt(process.env.DB_POOL_MAX || '20', 10), // Maximum active clients in pool
  idleTimeoutMillis: 30000, // How long a client is allowed to remain idle before being closed
  connectionTimeoutMillis: 2000, // Return an error if connection takes > 2 seconds
});

// Global error listener for idle clients in the pool
pool.on('error', (err) => {
  console.error('Database connection pool error:', err);
});

/**
 * Health check to verify we can successfully acquire a client and query the DB.
 * Used during server startup and by the Kubernetes readiness probe.
 */
export async function checkDatabaseHealth(): Promise<boolean> {
  let client;
  try {
    client = await pool.connect();
    await client.query('SELECT 1');
    return true;
  } catch (error) {
    console.error('Database health check failed:', error);
    return false;
  } finally {
    if (client) {
      client.release();
    }
  }
}
