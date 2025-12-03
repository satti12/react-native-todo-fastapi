from sqlalchemy import Column, String, Boolean, DateTime, Integer, Text
from sqlalchemy.sql import func
from database import Base
from datetime import datetime


class Task(Base):
    __tablename__ = "tasks"

    id = Column(String(255), primary_key=True, index=True)  # UUID can be up to 36 chars, but 255 is safe
    title = Column(String(500), nullable=False)  # Reasonable length for task title
    description = Column(Text, nullable=True)  # Text for longer descriptions (unlimited length)
    completed = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=datetime.now, nullable=False)
    updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now, nullable=False)
    deleted_at = Column(DateTime, nullable=True)

