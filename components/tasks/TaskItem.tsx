'use client';

import type { Task } from '@/lib/types';

interface TaskItemProps {
    task: Task;
    onToggle: (taskId: number) => void;
    onDelete: (taskId: number) => void;
}

export default function TaskItem({ task, onToggle, onDelete }: TaskItemProps) {
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    return (
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-start gap-3">
                <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => onToggle(task.id)}
                    className="mt-1 h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />

                <div className="flex-1 min-w-0">
                    <h3
                        className={`text-lg font-medium ${task.completed
                                ? 'line-through text-gray-400'
                                : 'text-gray-900'
                            }`}
                    >
                        {task.title}
                    </h3>

                    {task.description && (
                        <p
                            className={`mt-1 text-sm ${task.completed ? 'text-gray-400' : 'text-gray-600'
                                }`}
                        >
                            {task.description}
                        </p>
                    )}

                    <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
                        <span>Created: {formatDate(task.created_at)}</span>
                        {task.updated_at !== task.created_at && (
                            <span>Updated: {formatDate(task.updated_at)}</span>
                        )}
                    </div>
                </div>

                <button
                    onClick={() => onDelete(task.id)}
                    className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded transition-colors"
                    title="Delete task"
                >
                    Delete
                </button>
            </div>
        </div>
    );
}
