# Backend Migration Examples

## Quick Guide: Adding Column or Table in Backend

### Method 1: Auto-Create (Development - SQLite/MySQL)

**For Development:** SQLAlchemy automatically creates/updates tables based on models.

**Step 1:** Update `models.py`:
```python
class Task(Base):
    __tablename__ = "tasks"
    
    # ... existing columns
    priority = Column(String(50), default='medium', nullable=True)  # NEW
```

**Step 2:** Restart server - tables update automatically!

---

### Method 2: Manual SQL (MySQL/PostgreSQL)

**Step 1:** Create migration file `backend/migrations/add_priority.py`:
```python
from database import engine
from sqlalchemy import text

def migrate():
    with engine.connect() as conn:
        # Add column
        conn.execute(text("""
            ALTER TABLE tasks 
            ADD COLUMN priority VARCHAR(50) DEFAULT 'medium';
        """))
        conn.commit()
        print("✅ Priority column added")

if __name__ == "__main__":
    migrate()
```

**Step 2:** Run it:
```bash
python migrations/add_priority.py
```

---

### Method 3: Alembic (Production - Recommended)

**Setup (first time):**
```bash
pip install alembic
cd backend
alembic init alembic
```

**Configure `alembic/env.py`:**
```python
from models import Base, Task
target_metadata = Base.metadata
```

**Create migration:**
```bash
alembic revision --autogenerate -m "add priority column"
```

**Apply:**
```bash
alembic upgrade head
```

---

## Examples

### Example 1: Add Priority Column

**models.py:**
```python
priority = Column(String(50), default='medium', nullable=True)
```

**schemas.py:**
```python
class TaskCreate(TaskBase):
    priority: Optional[str] = 'medium'
```

### Example 2: Create Categories Table

**models.py:**
```python
class Category(Base):
    __tablename__ = "categories"
    id = Column(String(255), primary_key=True)
    name = Column(String(100), nullable=False)
    color = Column(String(50))
```

**database.py:**
```python
def init_db():
    from models import Task, Category
    Base.metadata.create_all(bind=engine)
```

---

## Important Notes

- **Development (SQLite):** Auto-creates on restart
- **Production (MySQL/PostgreSQL):** Use Alembic
- **Always backup** before migrations
- **Test first** on staging environment

