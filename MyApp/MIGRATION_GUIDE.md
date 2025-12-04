# Migration Guide - React Native & Backend

## 📱 React Native (Frontend) Migrations

### How Migrations Work

Migrations run automatically when the app starts. The system:
1. Checks the `_migrations` table for the current version
2. Applies any new migrations in order
3. Updates the version number

### Example 1: Adding a New Column to Existing Table

**Step 1:** Update the schema in `src/db/schema.ts`:
```typescript
export const tasks = sqliteTable('tasks', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description'),
  completed: integer('completed', { mode: 'boolean' }).default(false).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
  needsSync: integer('needs_sync', { mode: 'boolean' }).default(true).notNull(),
  deletedAt: integer('deleted_at', { mode: 'timestamp' }),
  // NEW COLUMN
  priority: text('priority').default('medium'), // Add this
});
```

**Step 2:** Add migration in `src/db/migrations.ts`:
```typescript
export const migrations: Record<number, string> = {
  1: `...`, // existing migration
  2: `
    ALTER TABLE tasks ADD COLUMN priority TEXT DEFAULT 'medium';
  `,
};
```

### Example 2: Creating a New Table

**Step 1:** Add schema in `src/db/schema.ts`:
```typescript
export const categories = sqliteTable('categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  color: text('color'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
});
```

**Step 2:** Add migration in `src/db/migrations.ts`:
```typescript
export const migrations: Record<number, string> = {
  1: `...`, // existing
  2: `
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      color TEXT,
      created_at INTEGER NOT NULL
    );
    
    CREATE INDEX IF NOT EXISTS idx_categories_name ON categories(name);
  `,
};
```

### Example 3: Renaming a Column

**Step 1:** Update schema (use new name):
```typescript
// Change 'description' to 'notes'
notes: text('notes'),
```

**Step 2:** Add migration:
```typescript
2: `
  -- SQLite doesn't support ALTER COLUMN, so we need to:
  -- 1. Create new table
  -- 2. Copy data
  -- 3. Drop old table
  -- 4. Rename new table
  
  CREATE TABLE tasks_new (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    notes TEXT,  -- renamed from description
    completed INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    needs_sync INTEGER NOT NULL DEFAULT 1,
    deleted_at INTEGER
  );
  
  INSERT INTO tasks_new (id, title, notes, completed, created_at, updated_at, needs_sync, deleted_at)
  SELECT id, title, description, completed, created_at, updated_at, needs_sync, deleted_at
  FROM tasks;
  
  DROP TABLE tasks;
  ALTER TABLE tasks_new RENAME TO tasks;
  
  CREATE INDEX IF NOT EXISTS idx_tasks_needs_sync ON tasks(needs_sync);
  CREATE INDEX IF NOT EXISTS idx_tasks_updated_at ON tasks(updated_at);
`,
```

### Migration Best Practices

1. **Always increment version number** - Use the next number (2, 3, 4...)
2. **Never modify existing migrations** - Only add new ones
3. **Test migrations** - Test on a device/emulator before production
4. **Use IF NOT EXISTS** - For tables/columns to avoid errors
5. **Add indexes** - For frequently queried columns

---

## 🐍 Backend (Python/FastAPI) Migrations

### How Backend Migrations Work

The backend uses SQLAlchemy's `Base.metadata.create_all()` which automatically creates tables based on models. For production, you should use Alembic for proper migrations.

### Example 1: Adding a New Column

**Step 1:** Update model in `backend/models.py`:
```python
class Task(Base):
    __tablename__ = "tasks"
    
    id = Column(String(255), primary_key=True, index=True)
    title = Column(String(500), nullable=False)
    description = Column(Text, nullable=True)
    completed = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=datetime.now, nullable=False)
    updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now, nullable=False)
    deleted_at = Column(DateTime, nullable=True)
    # NEW COLUMN
    priority = Column(String(50), default='medium', nullable=True)  # Add this
```

**Step 2:** For SQLite (development) - SQLAlchemy will handle it automatically on restart.

**Step 3:** For MySQL/PostgreSQL (production) - Use Alembic:

```bash
# Install Alembic
pip install alembic

# Initialize (first time only)
alembic init alembic

# Create migration
alembic revision --autogenerate -m "add priority column"

# Apply migration
alembic upgrade head
```

### Example 2: Creating a New Table

**Step 1:** Add new model in `backend/models.py`:
```python
class Category(Base):
    __tablename__ = "categories"
    
    id = Column(String(255), primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    color = Column(String(50), nullable=True)
    created_at = Column(DateTime, default=datetime.now, nullable=False)
```

**Step 2:** Import in `backend/database.py`:
```python
def init_db():
    from models import Task, Category  # Add Category
    Base.metadata.create_all(bind=engine)
```

**Step 3:** For production with Alembic:
```bash
alembic revision --autogenerate -m "create categories table"
alembic upgrade head
```

### Example 3: Manual SQL Migration (MySQL/PostgreSQL)

If you need more control, create a migration script:

**Create `backend/migrations/add_priority_column.py`:**
```python
from database import engine
from sqlalchemy import text

def add_priority_column():
    with engine.connect() as conn:
        conn.execute(text("""
            ALTER TABLE tasks 
            ADD COLUMN priority VARCHAR(50) DEFAULT 'medium';
        """))
        conn.commit()
        print("Priority column added successfully")

if __name__ == "__main__":
    add_priority_column()
```

Run it:
```bash
python migrations/add_priority_column.py
```

### Using Alembic (Recommended for Production)

**Setup Alembic:**

1. **Install:**
```bash
pip install alembic
```

2. **Initialize:**
```bash
cd backend
alembic init alembic
```

3. **Configure `alembic/env.py`:**
```python
from models import Base, Task  # Import your models
target_metadata = Base.metadata
```

4. **Create migration:**
```bash
alembic revision --autogenerate -m "add priority column"
```

5. **Apply migration:**
```bash
alembic upgrade head
```

6. **Rollback (if needed):**
```bash
alembic downgrade -1
```

---

## 🔄 Complete Example: Adding Priority Field

### Frontend (React Native)

**1. Update schema (`src/db/schema.ts`):**
```typescript
export const tasks = sqliteTable('tasks', {
  // ... existing fields
  priority: text('priority').default('medium'),
});
```

**2. Add migration (`src/db/migrations.ts`):**
```typescript
export const migrations: Record<number, string> = {
  1: `...`, // existing
  2: `ALTER TABLE tasks ADD COLUMN priority TEXT DEFAULT 'medium';`,
};
```

**3. Update TypeScript types** - They auto-update from schema!

### Backend (Python)

**1. Update model (`backend/models.py`):**
```python
class Task(Base):
    # ... existing fields
    priority = Column(String(50), default='medium', nullable=True)
```

**2. Update schema (`backend/schemas.py`):**
```python
class TaskCreate(BaseModel):
    # ... existing fields
    priority: Optional[str] = 'medium'
```

**3. For production:** Use Alembic migration

---

## ⚠️ Important Notes

### React Native:
- Migrations run automatically on app startup
- Never delete or modify existing migrations
- Always test on device/emulator
- SQLite has limited ALTER TABLE support

### Backend:
- SQLAlchemy auto-creates tables in development
- Use Alembic for production migrations
- Always backup database before migrations
- Test migrations on staging first

---

## 🚀 Quick Reference

### React Native Migration Steps:
1. Update `schema.ts` with new fields
2. Add migration SQL in `migrations.ts` with next version number
3. Restart app - migration runs automatically

### Backend Migration Steps (Development):
1. Update `models.py` with new fields
2. Restart server - SQLAlchemy creates/updates tables

### Backend Migration Steps (Production):
1. Update `models.py`
2. Run `alembic revision --autogenerate -m "description"`
3. Review generated migration file
4. Run `alembic upgrade head`

