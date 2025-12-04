import BackgroundFetch from 'react-native-background-fetch';
import { AppState } from 'react-native';
import { fullSync } from './syncService';

let isConfigured = false;

export async function configureBackgroundSync(): Promise<void> {
  if (isConfigured) return;

  try {
    await BackgroundFetch.configure(
      {
        minimumFetchInterval: 15, // 15 minutes
        stopOnTerminate: false,
        startOnBoot: true,
        enableHeadless: true,
      },
      async (taskId: string) => {
        console.log('[BackgroundFetch] Task started:', taskId);

        const state = AppState.currentState;
        // Extra safety check - don't sync if app is active
        if (state === 'active') {
          console.log('[BackgroundFetch] App in foreground, skipping sync');
          BackgroundFetch.finish(taskId);
          return;
        }

        try {
          const result = await fullSync();
          if (result.success) {
            console.log('[BackgroundFetch] Sync completed successfully');
          } else {
            console.log('[BackgroundFetch] Sync failed');
          }
        } catch (error) {
          console.error('[BackgroundFetch] Sync error:', error);
        }

        BackgroundFetch.finish(taskId);
      }
    );

    isConfigured = true;
    console.log('[BackgroundFetch] Configured successfully');
  } catch (error) {
    console.error('[BackgroundFetch] Setup error:', error);
  }
}

export async function startBackgroundSync(): Promise<void> {
  await configureBackgroundSync();
  await BackgroundFetch.start();
}

export async function stopBackgroundSync(): Promise<void> {
  await BackgroundFetch.stop();
}

