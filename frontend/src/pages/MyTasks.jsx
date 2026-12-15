
import { useEffect, useMemo, useState } from 'react';
import { getTasks } from '../api/taskApi';

const MyTasks = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                setLoading(true);
                setError('');

                const response = await getTasks();
                const result = response?.data ?? response;

                const taskList = Array.isArray(result)
                    ? result
                    : result?.tasks ?? result?.items ?? [];

                setTasks(Array.isArray(taskList) ? taskList : []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load tasks. Please try again.'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchTasks();
    }, []);

    const filteredTasks = useMemo(() => {
        return tasks.filter((task) => {
            const matchesSearch =
                task.title?.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesStatus =
                statusFilter === 'all' || task.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [tasks, searchTerm, statusFilter]);

    const filters = [
        { label: 'All Tasks', value: 'all' },
        { label: 'To Do', value: 'todo' },
        { label: 'In Progress', value: 'in_progress' },
        { label: 'Completed', value: 'completed' },
    ];

    if (loading) {
        return (
            <div className="min-h-screen bg-[#090b18] p-8 text-white">
                Loading tasks...
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-[#090b18] p-8 text-red-400">
                {error}
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#090b18] p-8 text-white">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">My Tasks</h1>
                <p className="mt-2 text-slate-400">
                    Manage and track all your tasks in one place.
                </p>
            </div>

            {/* Search */}
            <div className="mb-6">
                <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search tasks by title..."
                    className="w-full rounded-xl border border-white/10 bg-[#14182b] px-5 py-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-500 sm:max-w-md"
                />
            </div>

            {/* Status Filters */}
            <div className="mb-7 flex flex-wrap gap-3">
                {filters.map((filter) => (
                    <button
                        key={filter.value}
                        onClick={() => setStatusFilter(filter.value)}
                        className={`rounded-xl px-5 py-2.5 text-sm font-medium transition-all duration-300 ${statusFilter === filter.value
                                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/20'
                                : 'border border-white/10 bg-[#14182b] text-slate-400 hover:border-indigo-500/40 hover:text-white'
                            }`}
                    >
                        {filter.label}
                    </button>
                ))}
            </div>

            {/* Task Count */}
            <p className="mb-4 text-sm text-slate-400">
                Showing {filteredTasks.length} of {tasks.length} tasks
            </p>

            {/* Task List */}
            {filteredTasks.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-[#14182b] p-10 text-center">
                    <p className="text-slate-300">No matching tasks found.</p>
                    <p className="mt-2 text-sm text-slate-500">
                        Try changing your search or status filter.
                    </p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {filteredTasks.map((task) => (
                        <div
                            key={task.id}
                            className="rounded-2xl border border-white/10 bg-[#14182b] p-6 transition duration-300 hover:border-indigo-500/30"
                        >
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                    <h2 className="text-lg font-semibold">
                                        {task.title}
                                    </h2>
                                    <p className="mt-2 text-sm text-slate-400">
                                        {task.description}
                                    </p>
                                </div>

                                <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold capitalize text-amber-400">
                                    {task.status}
                                </span>
                            </div>

                            <div className="mt-5 flex flex-wrap gap-5 border-t border-white/10 pt-4 text-xs text-slate-400">
                                <span>
                                    Priority: {task.priority || 'Normal'}
                                </span>
                                <span>
                                    Due: {task.due_date || 'Not set'}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyTasks;
