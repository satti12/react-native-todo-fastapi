import { open } from '@op-engineering/op-sqlite';
import { drizzle } from 'drizzle-orm/op-sqlite';
import { migrations } from './migrations';
import * as schema from './schema';

// Initialize database connection
let dbConn: any = null;
let dbInstance: ReturnType<typeof drizzle> | null = null;

// Lazy initialization function
function initializeDatabaseConnection() {
  // Check if open is available (native module must be linked)
  if (typeof open === 'undefined' || typeof open !== 'function') {
    const errorMsg = 
      '\n❌ ERROR: open is not available!\n' +
      'The @op-engineering/op-sqlite native module is not properly linked.\n\n' +
      '🔧 FIX: You MUST rebuild the app completely:\n' +
      '   1. Stop Metro bundler (Ctrl+C)\n' +
      '   2. cd android && ./gradlew clean && cd ..\n' +
      '   3. Remove node_modules and reinstall: rm -rf node_modules && npm install\n' +
      '   4. npm start -- --reset-cache\n' +
      '   5. In a NEW terminal: npm run android\n\n' +
      '⚠️  Native modules require a FULL rebuild, not just a reload!\n' +
      '⚠️  Make sure you are running on a physical device or emulator, not just Metro bundler!';
    console.error(errorMsg);
    throw new Error('open is not available. Please rebuild the app completely.');
  }

  if (dbConn === null) {
    try {
      console.log('📦 Initializing database connection...');
      dbConn = open({ name: 'todoapp.db' });
      console.log('✅ Database connection created');
    } catch (error: any) {
      console.error('❌ Database initialization error:', error);
      console.error('\n🔧 Make sure to rebuild the app after installing @op-engineering/op-sqlite');
      throw error;
    }
  }

  if (dbInstance === null) {
    dbInstance = drizzle(dbConn, { schema });
  }

  return { dbConn, db: dbInstance };
}

// Export database instance (lazy initialization)
export function getDb() {
  const { db: dbInstance } = initializeDatabaseConnection();
  return dbInstance;
}

// Export connection for migration runner
export function getDbConnection() {
  const { dbConn: connection } = initializeDatabaseConnection();
  return connection;
}

// Export db as a getter for backward compatibility
// This ensures db is initialized when first accessed
export const db = new Proxy({} as ReturnType<typeof drizzle>, {
  get(_target, prop) {
    const dbInstance = getDb();
    const value = (dbInstance as any)[prop];
    if (typeof value === 'function') {
      return value.bind(dbInstance);
    }
    return value;
  },
});

// Migration runner
export async function runMigrations(): Promise<void> {
  try {
    // Ensure database is initialized
    const connection = getDbConnection();
    // Create migrations tracking table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS _migrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        version INTEGER NOT NULL UNIQUE,
        applied_at INTEGER NOT NULL
      );
    `);

    // Get current migration version
    const result = await connection.execute(
      'SELECT version FROM _migrations ORDER BY version DESC LIMIT 1'
    );
    const firstRow = result.rows?.[0] as { version: number } | undefined;

    let currentVersion = firstRow?.version ?? 0;

    // Get all migration versions
    const migrationVersions = Object.keys(migrations)
      .map(Number)
      .sort((a, b) => a - b);

    // Apply pending migrations
    for (const version of migrationVersions) {
      if (version > currentVersion) {
        const sql = migrations[version];
        await connection.execute(sql);
        await connection.execute(
          `INSERT INTO _migrations (version, applied_at) VALUES (?, ?)`,
          [version, Date.now()]
        );
        console.log(`Migration ${version} applied successfully`);
        currentVersion = version;
      }
    }
  } catch (error) {
    console.error('Migration error:', error);
    throw error;
  }
}

// Initialize database
export async function initDatabase(): Promise<void> {
  await runMigrations();
  console.log('Database initialized successfully');
}

