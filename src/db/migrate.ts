import { Client } from 'pg';
import * as fs from 'fs';
import * as path from 'path';

// Fetch database configuration from environment variables
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'taskdb',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
};

async function runMigrations() {
  console.log('Database Migrations: Starting...');
  const client = new Client(dbConfig);

  try {
    await client.connect();
    console.log('Database Migrations: Connected to PostgreSQL.');

    // 1. Create a tracking table if it doesn't exist
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL,
        executed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 2. Read migration files from the migrations directory
    const migrationsDir = path.join(__dirname, 'migrations');
    const files = fs.readdirSync(migrationsDir)
      .filter(file => file.endsWith('.sql'))
      .sort(); // Alphabetic sort guarantees sequential execution (e.g. 001, 002)

    // 3. Fetch list of migrations already executed
    const { rows } = await client.query('SELECT name FROM schema_migrations');
    const executedMigrations = new Set(rows.map((row: { name: string }) => row.name));

    // 4. Run pending migrations sequentially
    for (const file of files) {
      if (executedMigrations.has(file)) {
        console.log(`Database Migrations: Skip ${file} (already executed).`);
        continue;
      }

      console.log(`Database Migrations: Applying ${file}...`);
      const filePath = path.join(migrationsDir, file);
      const sql = fs.readFileSync(filePath, 'utf8');

      // Execute migration inside a database transaction for safety
      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
        await client.query('COMMIT');
        console.log(`Database Migrations: Successfully applied ${file}.`);
      } catch (err) {
        await client.query('ROLLBACK');
        console.error(`Database Migrations: FAILED to apply ${file}. Rolling back transaction...`);
        throw err;
      }
    }

    console.log('Database Migrations: Completed successfully.');
  } catch (error) {
    console.error('Database Migrations: Migration execution failed:', error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

runMigrations();
