
import { useState } from 'react';
import { createTask, updateTask } from '../api/taskApi';

const TaskForm = ({ onClose, onTaskCreated, initialTask = null }) => {
    const normalizeStatus = (status) => {
        if (status === 'in-progress') return 'in_progress';
        if (status === 'done') return 'completed';
        return status || 'todo';
    };

    const [formData, setFormData] = useState({
        title: initialTask?.title || '',
        description: initialTask?.description || '',
        status: normalizeStatus(initialTask?.status),
        priority: initialTask?.priority || 'medium',
        due_date: initialTask?.due_date || '',
    });
    const isEditing = Boolean(initialTask);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!formData.title.trim()) {
            setError('Please enter a task title.');
            return;
        }

        setLoading(true);

        try {
            const taskData = {
                ...formData,
                title: formData.title.trim(),
                description: formData.description.trim(),
            };

            if (isEditing) {
                await updateTask(initialTask.id, taskData);
            } else {
                await createTask(taskData);
            }

            await onTaskCreated();
            onClose();
        } catch (err) {
            console.error('Save task error:', err);
            setError(
                err.response?.data?.message ||
                'Unable to save task. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
            <div className="my-auto w-full max-w-xl rounded-2xl border border-white/10 bg-[#14182b] p-6 shadow-2xl sm:p-8">

                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-white">
                            {isEditing ? 'Edit Task' : 'Create New Task'}
                        </h2>
                        <p className="mt-1 text-sm text-slate-400">
                            Add a task to your workspace.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg px-3 py-2 text-xl text-slate-400 transition hover:bg-white/10 hover:text-white"
                        aria-label="Close form"
                    >
                        ×
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-300">
                            Task title *
                        </label>

                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="Enter task title"
                            maxLength={255}
                            required
                            className="w-full rounded-xl border border-white/10 bg-[#0f1324] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-300">
                            Description
                        </label>

                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Describe your task..."
                            rows={4}
                            className="w-full resize-none rounded-xl border border-white/10 bg-[#0f1324] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-300">
                                Status
                            </label>

                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full rounded-xl border border-white/10 bg-[#0f1324] px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                            >
                                <option value="todo">Pending</option>
                                <option value="in_progress">In Progress</option>
                                <option value="completed">Completed</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-300">
                                Priority
                            </label>

                            <select
                                name="priority"
                                value={formData.priority}
                                onChange={handleChange}
                                className="w-full rounded-xl border border-white/10 bg-[#0f1324] px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-300">
                            Due date
                        </label>

                        <input
                            type="date"
                            name="due_date"
                            value={formData.due_date}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-white/10 bg-[#0f1324] px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                        />
                    </div>

                    {error && (
                        <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                            {error}
                        </div>
                    )}

                    <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            className="rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/5 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? 'Saving...' : isEditing ? 'Update Task' : 'Create Task →'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TaskForm;
