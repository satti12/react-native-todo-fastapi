import { db } from '../db/database';
import { tasks, Task } from '../db/schema';
import { eq, and, isNull } from 'drizzle-orm';

// For Android Emulator, use: http://10.0.2.2:8000
// For iOS Simulator, use: http://localhost:8000
// For physical device, use your computer's IP: http://192.168.x.x:8000
const API_BASE_URL = __DEV__
  ? 'http://10.179.103.156:8000' // Android emulator - change to localhost for iOS
  : 'http://10.179.103.156:8000';

interface SyncResponse {
  success: boolean;
  syncedTasks?: Task[];
  conflicts?: any[];
}

// Get all tasks that need syncing
export async function getUnsyncedTasks(): Promise<Task[]> {
  const unsynced = await db
    .select()
    .from(tasks)
    .where(eq(tasks.needsSync, true));
  return unsynced;
}

// Mark tasks as synced
export async function markTasksAsSynced(taskIds: string[]): Promise<void> {
  if (taskIds.length === 0) return;

  for (const id of taskIds) {
    await db
      .update(tasks)
      .set({ needsSync: false })
      .where(eq(tasks.id, id));
  }
}

// Push local changes to backend
export async function pushToBackend(): Promise<SyncResponse> {
  try {
    const unsyncedTasks = await getUnsyncedTasks();

    if (unsyncedTasks.length === 0) {
      console.log('[Sync] No unsynced tasks to push');
      return { success: true, syncedTasks: [] };
    }

    console.log(`[Sync] Pushing ${unsyncedTasks.length} tasks to ${API_BASE_URL}/api/sync/push`);

    const response = await fetch(`${API_BASE_URL}/api/sync/push`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tasks: unsyncedTasks.map((task) => ({
          id: task.id,
          title: task.title,
          description: task.description,
          completed: task.completed,
          createdAt: task.createdAt?.getTime(),
          updatedAt: task.updatedAt?.getTime(),
          deletedAt: task.deletedAt?.getTime(),
        })),
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[Sync] Push failed: ${response.status} ${response.statusText}`, errorText);
      throw new Error(`Sync failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('[Sync] Push successful:', data);
    const syncedIds = unsyncedTasks.map((t) => t.id);
    await markTasksAsSynced(syncedIds);

    return { success: true, syncedTasks: unsyncedTasks };
  } catch (error: any) {
    console.error('[Sync] Push sync error:', error.message || error);
    if (error.message?.includes('Network request failed') || error.message?.includes('fetch')) {
      console.error('[Sync] Network error - check if backend server is running on', API_BASE_URL);
    }
    return { success: false };
  }
}

// Pull changes from backend
export async function pullFromBackend(): Promise<SyncResponse> {
  try {
    // Get last sync timestamp (or use a default)
    const lastTask = await db
      .select()
      .from(tasks)
      .orderBy(tasks.updatedAt)
      .limit(1);

    const lastSyncTime = lastTask[0]?.updatedAt?.getTime() ?? 0;
    console.log(`[Sync] Pulling changes since ${lastSyncTime} from ${API_BASE_URL}/api/sync/pull`);

    const response = await fetch(
      `${API_BASE_URL}/api/sync/pull?since=${lastSyncTime}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[Sync] Pull failed: ${response.status} ${response.statusText}`, errorText);
      throw new Error(`Pull failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const remoteTasks = data.tasks || [];
    console.log(`[Sync] Pulled ${remoteTasks.length} tasks from server`);

    // Merge remote tasks into local database
    for (const remoteTask of remoteTasks) {
      const existing = await db
        .select()
        .from(tasks)
        .where(eq(tasks.id, remoteTask.id))
        .limit(1);

      if (existing.length > 0) {
        // Update existing task (server wins for now)
        await db
          .update(tasks)
          .set({
            title: remoteTask.title,
            description: remoteTask.description,
            completed: remoteTask.completed,
            updatedAt: new Date(remoteTask.updatedAt),
            needsSync: false,
          })
          .where(eq(tasks.id, remoteTask.id));
      } else {
        // Insert new task
        await db.insert(tasks).values({
          id: remoteTask.id,
          title: remoteTask.title,
          description: remoteTask.description,
          completed: remoteTask.completed,
          createdAt: new Date(remoteTask.createdAt),
          updatedAt: new Date(remoteTask.updatedAt),
          needsSync: false,
        });
      }
    }

    return { success: true, syncedTasks: remoteTasks };
  } catch (error: any) {
    console.error('[Sync] Pull sync error:', error.message || error);
    if (error.message?.includes('Network request failed') || error.message?.includes('fetch')) {
      console.error('[Sync] Network error - check if backend server is running on', API_BASE_URL);
    }
    return { success: false };
  }
}

// Full sync (push then pull)
export async function fullSync(): Promise<SyncResponse> {
  try {
    console.log('[Sync] Starting full sync...');
    const pushResult = await pushToBackend();
    if (!pushResult.success) {
      console.error('[Sync] Push failed, aborting sync');
      return pushResult;
    }

    const pullResult = await pullFromBackend();
    if (pullResult.success) {
      console.log('[Sync] Full sync completed successfully');
    } else {
      console.error('[Sync] Pull failed');
    }
    return pullResult;
  } catch (error: any) {
    console.error('[Sync] Full sync error:', error.message || error);
    return { success: false };
  }
}

