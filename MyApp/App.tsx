import './global.css';
import 'react-native-get-random-values';
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { initDatabase } from './src/db/database';
import { startBackgroundSync } from './src/services/backgroundSync';
import { fullSync } from './src/services/syncService';
import {
  getAllTasks,
  createTask,
  toggleTask,
  deleteTask,
} from './src/services/taskService';
import { Task } from './src/db/schema';
import TaskInput from './src/components/TaskInput';
import TaskList from './src/components/TaskList';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Initialize database
      await initDatabase();

      // Start background sync
      await startBackgroundSync();

      // Load tasks
      await loadTasks();

      // Initial sync with backend
      await handleSync();
    } catch (error) {
      console.error('Initialization error:', error);
      Alert.alert('Error', 'Failed to initialize app');
    } finally {
      setLoading(false);
    }
  };

  const loadTasks = async () => {
    try {
      const allTasks = await getAllTasks();
      setTasks(allTasks);
    } catch (error) {
      console.error('Load tasks error:', error);
    }
  };

  const handleAddTask = async (title: string, description?: string) => {
    try {
      await createTask({ title, description });
      await loadTasks();
    } catch (error) {
      console.error('Add task error:', error);
      Alert.alert('Error', 'Failed to add task');
    }
  };

  const handleToggleTask = async (id: string) => {
    try {
      await toggleTask(id);
      await loadTasks();
    } catch (error) {
      console.error('Toggle task error:', error);
    }
  };

  const handleDeleteTask = async (id: string) => {
    Alert.alert('Delete Task', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTask(id);
            await loadTasks();
          } catch (error) {
            console.error('Delete task error:', error);
            Alert.alert('Error', 'Failed to delete task');
          }
        },
      },
    ]);
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const result = await fullSync();
      if (result.success) {
        await loadTasks();
        Alert.alert('Success', 'Sync completed successfully');
      } else {
        Alert.alert('Error', 'Sync failed. Check your connection.');
      }
    } catch (error) {
      console.error('Sync error:', error);
      Alert.alert('Error', 'Sync failed');
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text className="text-lg text-gray-600">Loading...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-100">
      <View className="flex-row justify-between items-center p-4 pt-16 bg-green-500">
        <Text className="text-2xl font-bold text-white">Todo App</Text>
        <TouchableOpacity
          className="bg-white/20 px-4 py-2 rounded-lg"
          onPress={handleSync}
          disabled={syncing}
        >
          <Text className="text-white text-sm font-semibold">
            {syncing ? 'Syncing...' : '🔄 Sync'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={syncing} onRefresh={handleSync} />
        }
      >
        <TaskInput onAddTask={handleAddTask} />
        <TaskList
          tasks={tasks}
          onToggleTask={handleToggleTask}
          onDeleteTask={handleDeleteTask}
        />
      </ScrollView>
    </View>
  );
}
