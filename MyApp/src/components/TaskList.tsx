import React from 'react';
import { View, Text, TouchableOpacity, FlatList } from 'react-native';
import { Task } from '../db/schema';

interface TaskListProps {
  tasks: Task[];
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

export default function TaskList({
  tasks,
  onToggleTask,
  onDeleteTask,
}: TaskListProps) {
  const renderTask = ({ item }: { item: Task }) => (
    <View className="flex-row items-center bg-white p-4 my-1 mx-4 rounded-lg shadow-sm">
      <TouchableOpacity
        className="flex-1 flex-row items-center"
        onPress={() => onToggleTask(item.id)}
      >
        <View
          className={`w-6 h-6 rounded-full border-2 border-green-500 mr-3 items-center justify-center ${
            item.completed ? 'bg-green-500' : ''
          }`}
        >
          {item.completed && <Text className="text-white text-base font-bold">✓</Text>}
        </View>
        <View className="flex-1">
          <Text
            className={`text-base font-semibold ${
              item.completed
                ? 'line-through text-gray-400'
                : 'text-gray-800'
            }`}
          >
            {item.title}
          </Text>
          {item.description && (
            <Text className="text-sm text-gray-600 mt-1">{item.description}</Text>
          )}
        </View>
      </TouchableOpacity>
      <TouchableOpacity
        className="p-2"
        onPress={() => onDeleteTask(item.id)}
      >
        <Text className="text-xl">🗑️</Text>
      </TouchableOpacity>
    </View>
  );

  if (tasks.length === 0) {
    return (
      <View className="flex-1 justify-center items-center p-8">
        <Text className="text-base text-gray-400 text-center">
          No tasks yet. Add one above!
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={tasks}
      renderItem={renderTask}
      keyExtractor={(item) => item.id}
      className="flex-1"
    />
  );
}

