import { db } from '../db/database';
import { tasks, Task, NewTask } from '../db/schema';
import { eq, and, isNull, desc } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';

// Get all active tasks (not deleted)
export async function getAllTasks(): Promise<Task[]> {
  const allTasks = await db
    .select()
    .from(tasks)
    .where(isNull(tasks.deletedAt))
    .orderBy(desc(tasks.updatedAt));
  return allTasks;
}

// Get task by ID
export async function getTaskById(id: string): Promise<Task | null> {
  const result = await db
    .select()
    .from(tasks)
    .where(and(eq(tasks.id, id), isNull(tasks.deletedAt)))
    .limit(1);
  return result[0] || null;
}

// Create a new task
export async function createTask(taskData: {
  title: string;
  description?: string;
}): Promise<Task> {
  const now = new Date();
  const newTask: NewTask = {
    id: uuidv4(),
    title: taskData.title,
    description: taskData.description || null,
    completed: false,
    createdAt: now,
    updatedAt: now,
    needsSync: true,
    deletedAt: null,
  };

  await db.insert(tasks).values(newTask);
  const created = await getTaskById(newTask.id);
  return created!;
}

// Update a task
export async function updateTask(
  id: string,
  updates: {
    title?: string;
    description?: string;
    completed?: boolean;
  }
): Promise<Task | null> {
  const updateData: any = {
    updatedAt: new Date(),
    needsSync: true,
  };

  if (updates.title !== undefined) updateData.title = updates.title;
  if (updates.description !== undefined)
    updateData.description = updates.description;
  if (updates.completed !== undefined) updateData.completed = updates.completed;

  await db.update(tasks).set(updateData).where(eq(tasks.id, id));
  return getTaskById(id);
}

// Delete a task (soft delete)
export async function deleteTask(id: string): Promise<void> {
  await db
    .update(tasks)
    .set({
      deletedAt: new Date(),
      needsSync: true,
      updatedAt: new Date(),
    })
    .where(eq(tasks.id, id));
}

// Toggle task completion
export async function toggleTask(id: string): Promise<Task | null> {
  const task = await getTaskById(id);
  if (!task) return null;

  return updateTask(id, { completed: !task.completed });
}

