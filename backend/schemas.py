from pydantic import BaseModel
from typing import Optional


class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    completed: bool = False


class TaskCreate(TaskBase):
    id: str
    createdAt: Optional[int] = None  # timestamp in milliseconds
    updatedAt: Optional[int] = None  # timestamp in milliseconds


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    completed: Optional[bool] = None
    updatedAt: Optional[int] = None  # timestamp in milliseconds


class TaskResponse(TaskBase):
    id: str
    created_at: str
    updated_at: str
    deleted_at: Optional[str] = None

    class Config:
        from_attributes = True


class TaskSyncData(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    completed: bool
    createdAt: int  # timestamp in milliseconds
    updatedAt: int  # timestamp in milliseconds
    deletedAt: Optional[int] = None  # timestamp in milliseconds


class SyncPushRequest(BaseModel):
    tasks: list[TaskSyncData]


class SyncPullResponse(BaseModel):
    success: bool
    tasks: list[TaskSyncData]

