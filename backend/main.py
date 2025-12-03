from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List, Optional
import os
from dotenv import load_dotenv

from database import SessionLocal, engine, init_db, get_db
from models import Base, Task as TaskModel
from schemas import TaskCreate, TaskUpdate, TaskResponse, SyncPushRequest, SyncPullResponse

# Load environment variables
load_dotenv()

# Get environment variables
ENVIRONMENT = os.getenv("ENVIRONMENT", "development")
SERVER_PORT = int(os.getenv("SERVER_PORT", "8000"))
BASE_URL = os.getenv("BASE_URL", f"http://localhost:{SERVER_PORT}")
FRONTEND_URL = os.getenv("FRONTEND_URL", "*")
DEBUG = os.getenv("DEBUG", "false").lower() == "true"

# Initialize database
init_db()

app = FastAPI(
    title="Todo App API", 
    version="1.0.0",
    debug=DEBUG
)

# CORS middleware - allow frontend URL or all origins in development
# For development, allow all origins to make testing easier
if ENVIRONMENT == "development":
    cors_origins = ["*"]
else:
    cors_origins = [FRONTEND_URL] if FRONTEND_URL != "*" else ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def read_root():
    return {"message": "Todo App API", "status": "running"}


def task_to_response(task: TaskModel) -> TaskResponse:
    """Convert TaskModel to TaskResponse with datetime to string conversion"""
    return TaskResponse(
        id=task.id,
        title=task.title,
        description=task.description,
        completed=task.completed,
        created_at=task.created_at.isoformat() if task.created_at else "",
        updated_at=task.updated_at.isoformat() if task.updated_at else "",
        deleted_at=task.deleted_at.isoformat() if task.deleted_at else None,
    )


@app.get("/api/tasks", response_model=List[TaskResponse])
def get_tasks(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Get all tasks"""
    tasks = db.query(TaskModel).filter(TaskModel.deleted_at == None).offset(skip).limit(limit).all()
    return [task_to_response(task) for task in tasks]


@app.get("/api/tasks/{task_id}", response_model=TaskResponse)
def get_task(task_id: str, db: Session = Depends(get_db)):
    """Get a single task by ID"""
    task = db.query(TaskModel).filter(TaskModel.id == task_id, TaskModel.deleted_at == None).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task_to_response(task)


@app.post("/api/tasks", response_model=TaskResponse)
def create_task(task: TaskCreate, db: Session = Depends(get_db)):
    """Create a new task"""
    db_task = TaskModel(
        id=task.id,
        title=task.title,
        description=task.description,
        completed=task.completed,
        created_at=datetime.fromtimestamp(task.createdAt / 1000) if task.createdAt else datetime.now(),
        updated_at=datetime.fromtimestamp(task.updatedAt / 1000) if task.updatedAt else datetime.now(),
    )
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return task_to_response(db_task)


@app.put("/api/tasks/{task_id}", response_model=TaskResponse)
def update_task(task_id: str, task_update: TaskUpdate, db: Session = Depends(get_db)):
    """Update a task"""
    db_task = db.query(TaskModel).filter(TaskModel.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    if task_update.title is not None:
        db_task.title = task_update.title
    if task_update.description is not None:
        db_task.description = task_update.description
    if task_update.completed is not None:
        db_task.completed = task_update.completed
    if task_update.updatedAt is not None:
        db_task.updated_at = datetime.fromtimestamp(task_update.updatedAt / 1000)
    
    db.commit()
    db.refresh(db_task)
    return task_to_response(db_task)


@app.delete("/api/tasks/{task_id}")
def delete_task(task_id: str, db: Session = Depends(get_db)):
    """Soft delete a task"""
    db_task = db.query(TaskModel).filter(TaskModel.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    db_task.deleted_at = datetime.now()
    db.commit()
    return {"message": "Task deleted successfully"}


@app.post("/api/sync/push")
def sync_push(request: SyncPushRequest, db: Session = Depends(get_db)):
    """Push local changes to server"""
    synced_tasks = []
    
    for task_data in request.tasks:
        # Check if task exists
        db_task = db.query(TaskModel).filter(TaskModel.id == task_data.id).first()
        
        if task_data.deletedAt:
            # Soft delete
            if db_task:
                db_task.deleted_at = datetime.fromtimestamp(task_data.deletedAt / 1000)
                db_task.updated_at = datetime.fromtimestamp(task_data.updatedAt / 1000)
        else:
            # Create or update
            if db_task:
                # Update existing
                db_task.title = task_data.title
                db_task.description = task_data.description
                db_task.completed = task_data.completed
                db_task.updated_at = datetime.fromtimestamp(task_data.updatedAt / 1000)
                if db_task.deleted_at:
                    db_task.deleted_at = None  # Restore if was deleted
            else:
                # Create new
                db_task = TaskModel(
                    id=task_data.id,
                    title=task_data.title,
                    description=task_data.description,
                    completed=task_data.completed,
                    created_at=datetime.fromtimestamp(task_data.createdAt / 1000),
                    updated_at=datetime.fromtimestamp(task_data.updatedAt / 1000),
                )
                db.add(db_task)
        
        synced_tasks.append(task_data.id)
    
    db.commit()
    
    return {
        "success": True,
        "synced_count": len(synced_tasks),
        "synced_ids": synced_tasks
    }


@app.get("/api/sync/pull", response_model=SyncPullResponse)
def sync_pull(since: int = 0, db: Session = Depends(get_db)):
    """Pull changes from server since timestamp"""
    since_dt = datetime.fromtimestamp(since / 1000) if since > 0 else datetime.min
    
    # Get all tasks updated after the timestamp
    tasks = db.query(TaskModel).filter(
        TaskModel.updated_at >= since_dt
    ).all()
    
    task_responses = []
    for task in tasks:
        task_responses.append({
            "id": task.id,
            "title": task.title,
            "description": task.description,
            "completed": task.completed,
            "createdAt": int(task.created_at.timestamp() * 1000),
            "updatedAt": int(task.updated_at.timestamp() * 1000),
            "deletedAt": int(task.deleted_at.timestamp() * 1000) if task.deleted_at else None,
        })
    
    return {
        "success": True,
        "tasks": task_responses
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=SERVER_PORT)

