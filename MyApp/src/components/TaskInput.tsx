import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
} from 'react-native';

interface TaskInputProps {
  onAddTask: (title: string, description?: string) => void;
}

export default function TaskInput({ onAddTask }: TaskInputProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleAdd = () => {
    if (title.trim()) {
      onAddTask(title.trim(), description.trim() || undefined);
      setTitle('');
      setDescription('');
    }
  };

  return (
    <View className="p-4 bg-white border-b border-gray-200">
      <TextInput
        className="border border-gray-300 rounded-lg p-3 text-base mb-2"
        placeholder="Task title..."
        value={title}
        onChangeText={setTitle}
        onSubmitEditing={handleAdd}
      />
      <TextInput
        className="border border-gray-300 rounded-lg p-3 text-sm mb-3 min-h-[60px]"
        placeholder="Description (optional)..."
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={2}
        textAlignVertical="top"
      />
      <TouchableOpacity
        className={`p-3.5 rounded-lg items-center ${
          title.trim() ? 'bg-green-500' : 'bg-gray-300'
        }`}
        onPress={handleAdd}
        disabled={!title.trim()}
      >
        <Text className="text-white text-base font-semibold">Add Task</Text>
      </TouchableOpacity>
    </View>
  );
}

