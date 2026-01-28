'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import type { Task } from '@/lib/types';
import TaskItem from './TaskItem';
import TaskForm from './TaskForm';
import FilterBar from './FilterBar';

interface TaskListProps {
    userId: string;
}

export default function TaskList({ userId }: TaskListProps) {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
    const [sortBy, setSortBy] = useState<'created' | 'title' | 'updated'>('created');

    const loadTasks = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await api.getTasks(userId, { status: filter, sort: sortBy, order: 'desc' });
            setTasks(data);
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to load tasks');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTasks();
    }, [userId, filter, sortBy]);

    const handleCreate = async (title: string, description?: string) => {
        try {
            await api.createTask(userId, { title, description });
            setShowForm(false);
            await loadTasks();
        } catch (err: any) {
            throw new Error(err.response?.data?.detail || 'Failed to create task');
        }
    };

    const handleToggle = async (taskId: number) => {
        try {
            await api.toggleComplete(userId, taskId);
            await loadTasks();
        } catch (err) {
            console.error('Failed to toggle task:', err);
        }
    };

    const handleDelete = async (taskId: number) => {
        if (!confirm('Are you sure you want to delete this task?')) return;
        try {
            await api.deleteTask(userId, taskId);
            await loadTasks();
        } catch (err) {
            console.error('Failed to delete task:', err);
        }
    };

    if (loading && tasks.length === 0) {
        return (
            <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="mt-4 text-gray-600">Loading tasks...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <FilterBar
                currentFilter={filter}
                currentSort={sortBy}
                onFilterChange={(f) => setFilter(f as any)}
                onSortChange={(s) => setSortBy(s as any)}
            />

            {!showForm && (
                <button
                    onClick={() => setShowForm(true)}
                    className="w-full px-4 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                >
                    <span className="text-xl">+</span>
                    <span>Add New Task</span>
                </button>
            )}

            {showForm && (
                <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                    <TaskForm
                        onSubmit={handleCreate}
                        onCancel={() => setShowForm(false)}
                    />
                </div>
            )}

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                </div>
            )}

            <div className="space-y-3">
                {tasks.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-lg border-2 border-dashed border-gray-300">
                        <p className="text-gray-500 text-lg">No tasks found</p>
                        <p className="text-gray-400 text-sm mt-2">
                            {filter !== 'all' ? 'Try changing your filter' : 'Create your first task to get started'}
                        </p>
                    </div>
                ) : (
                    tasks.map((task) => (
                        <TaskItem
                            key={task.id}
                            task={task}
                            onToggle={handleToggle}
                            onDelete={handleDelete}
                        />
                    ))
                )}
            </div>
        </div>
    );
}
