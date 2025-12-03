from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Database URL - supports PostgreSQL, MySQL, or SQLite
# PostgreSQL: postgresql://user:password@localhost:5432/todoapp
# MySQL: mysql+pymysql://user:password@localhost:3306/todoApp
# SQLite: sqlite:///./todoapp.db (fallback for development)

DATABASE_URL = os.getenv(
    "DATABASE_URL", 
    "sqlite:///./todoapp.db"  # Default to SQLite for development
)

# For MySQL, ensure we use pymysql driver if not specified
if DATABASE_URL.startswith("mysql://"):
    DATABASE_URL = DATABASE_URL.replace("mysql://", "mysql+pymysql://", 1)
elif DATABASE_URL.startswith("mysql+aiomysql://"):
    # Convert async MySQL to sync pymysql (since we're using sync SQLAlchemy)
    DATABASE_URL = DATABASE_URL.replace("mysql+aiomysql://", "mysql+pymysql://", 1)

# Create engine with appropriate connection args
if DATABASE_URL.startswith("sqlite"):
    # SQLite specific connection args
    engine = create_engine(
        DATABASE_URL, 
        connect_args={"check_same_thread": False}
    )
else:
    # PostgreSQL/MySQL - no special connection args needed
    engine = create_engine(DATABASE_URL, pool_pre_ping=True)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def init_db():
    """Initialize database tables"""
    from models import Task  # Import here to avoid circular imports
    Base.metadata.create_all(bind=engine)


def get_db():
    """Dependency to get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

