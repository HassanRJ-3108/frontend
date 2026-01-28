'use client';

import { useState } from 'react';

interface TaskFormProps {
    onSubmit: (title: string, description?: string) => Promise<void>;
    onCancel: () => void;
}

export default function TaskForm({ onSubmit, onCancel }: TaskFormProps) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [submitting, setSubmitting] = useState(false);

    const validate = () => {
        const newErrors: Record<string, string> = {};

        if (!title || title.trim().length === 0) {
            newErrors.title = 'Title is required';
        } else if (title.length > 200) {
            newErrors.title = 'Title must be 200 characters or less';
        }

        if (description && description.length > 1000) {
            newErrors.description = 'Description must be 1000 characters or less';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validate()) return;

        try {
            setSubmitting(true);
            await onSubmit(title.trim(), description.trim() || undefined);
            setTitle('');
            setDescription('');
            setErrors({});
        } catch (error: any) {
            setErrors({ form: error.message || 'Failed to create task' });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                    Title *
                </label>
                <input
                    id="title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter task title"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    maxLength={200}
                />
                <div className="flex justify-between mt-1">
                    {errors.title && <p className="text-red-500 text-sm">{errors.title}</p>}
                    <p className="text-xs text-gray-500 ml-auto">{title.length}/200</p>
                </div>
            </div>

            <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                    Description (optional)
                </label>
                <textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Enter task description"
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    maxLength={1000}
                />
                <div className="flex justify-between mt-1">
                    {errors.description && <p className="text-red-500 text-sm">{errors.description}</p>}
                    <p className="text-xs text-gray-500 ml-auto">{description.length}/1000</p>
                </div>
            </div>

            {errors.form && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
                    {errors.form}
                </div>
            )}

            <div className="flex gap-3">
                <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    {submitting ? 'Creating...' : 'Create Task'}
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                >
                    Cancel
                </button>
            </div>
        </form>
    );
}
