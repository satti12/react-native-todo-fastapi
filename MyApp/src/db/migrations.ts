// Migration SQL files - these will be applied on app startup
// 
// HOW TO ADD A NEW MIGRATION:
// 1. Add a new entry with the next version number
// 2. Write your SQL to add column, create table, etc.
// 3. The migration will run automatically on next app start
//
// EXAMPLE: To add a 'priority' column:
// 2: `ALTER TABLE tasks ADD COLUMN priority TEXT DEFAULT 'medium';`
//
export const migrations: Record<number, string> = {
  1: `
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      completed INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      needs_sync INTEGER NOT NULL DEFAULT 1,
      deleted_at INTEGER
    );
    
    CREATE INDEX IF NOT EXISTS idx_tasks_needs_sync ON tasks(needs_sync);
    CREATE INDEX IF NOT EXISTS idx_tasks_updated_at ON tasks(updated_at);
  `,
  
  // EXAMPLE MIGRATION - Uncomment and modify as needed
  // 2: `
  //   ALTER TABLE tasks ADD COLUMN priority TEXT DEFAULT 'medium';
  //   CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
  // `,
  
  // EXAMPLE: Create a new table
  // 3: `
  //   CREATE TABLE IF NOT EXISTS categories (
  //     id TEXT PRIMARY KEY,
  //     name TEXT NOT NULL,
  //     color TEXT,
  //     created_at INTEGER NOT NULL
  //   );
  // `,
};

