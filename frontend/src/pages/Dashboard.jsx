
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getTasks, deleteTask } from '../api/taskApi';
import TaskForm from '../components/TaskForm';
import { CheckCircle2 } from 'lucide-react';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState('dashboard');
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showTaskForm, setShowTaskForm] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [sortBy, setSortBy] = useState('newest');
    const [currentPage, setCurrentPage] = useState(1);
    const tasksPerPage = 6;

    // First filter tasks
    const filteredTasks = tasks.filter((task) => {
        const matchesSearch = task.title
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase());

        const matchesStatus =
            statusFilter === 'all' || task.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Then sort the filtered tasks
    const sortedTasks = [...filteredTasks].sort((a, b) => {
        switch (sortBy) {
            case 'oldest':
                return new Date(a.created_at || 0) - new Date(b.created_at || 0);

            case 'due_date':
                if (!a.due_date) return 1;
                if (!b.due_date) return -1;
                return new Date(a.due_date) - new Date(b.due_date);

            case 'priority': {
                const priorityOrder = {
                    high: 3,
                    medium: 2,
                    low: 1,
                };

                return (
                    (priorityOrder[b.priority?.toLowerCase()] || 0) -
                    (priorityOrder[a.priority?.toLowerCase()] || 0)
                );
            }

            default:
                return new Date(b.created_at || 0) - new Date(a.created_at || 0);
        }
    });
    const totalPages = Math.ceil(sortedTasks.length / tasksPerPage);

    const paginatedTasks = sortedTasks.slice(
        (currentPage - 1) * tasksPerPage,
        currentPage * tasksPerPage
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, statusFilter, sortBy]);
    const fetchTasks = async () => {
        setLoading(true);
        setError('');

        try {
            const response = await getTasks();

            // Handle common API response structures.
            const result = response?.data ?? response;

            const taskList = Array.isArray(result)
                ? result
                : result?.tasks ?? result?.items ?? [];

            setTasks(Array.isArray(taskList) ? taskList : []);
        } catch (err) {
            console.error('Task fetching error:', err);
            setError(
                err.response?.data?.message ||
                'Unable to load tasks. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const handleDeleteTask = async (taskId) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this task?'
        );

        if (!confirmed) return;

        try {
            await deleteTask(taskId);
            await fetchTasks();
        } catch (err) {
            console.error('Delete task error:', err);

            alert(
                err.response?.data?.message ||
                'Unable to delete task. Please try again.'
            );
        }
    };

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login', { replace: true });
        } catch (err) {
            console.error('Logout failed:', err);
        }
    };

    const completedTasks = tasks.filter(
        task => task.status === 'completed'
    ).length;

    const inProgressTasks = tasks.filter(
        task => task.status === 'in_progress'
    ).length;

    const pendingTasks = tasks.filter(
        task => task.status === 'todo'
    ).length;

    const completionRate = tasks.length
        ? Math.round((completedTasks / tasks.length) * 100)
        : 0;

    const stats = [
        { title: 'Total Tasks', value: tasks.length, icon: '▤' },
        { title: 'Completed', value: completedTasks, icon: '✓' },
        { title: 'In Progress', value: inProgressTasks, icon: '◷' },
        { title: 'Todo', value: pendingTasks, icon: '◌' },
    ];

    const formatStatus = (status) => {
        const labels = {
            todo: 'Todo',
            'in_progress': 'In Progress',
            completed: 'Completed',
        };

        return labels[status] || status;
    };

    const getStatusStyle = (status) => {
        const styles = {
            todo: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
            'in_progress': 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
            completed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
        };

        return styles[status] || 'bg-white/10 text-slate-300 border-white/10';
    };

    const TaskCard = ({ task }) => (
        <div className="rounded-2xl border border-white/10 bg-[#14182b] p-5 transition duration-300 hover:-translate-y-1 hover:border-indigo-400/40">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="text-left">
                    <h3 className="font-semibold text-white">
                        {task.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-400">
                        {task.description || 'No description provided.'}
                    </p>
                </div>

                <span className={`rounded-full border px-3 py-1 text-xs font-medium ${getStatusStyle(task.status)}`}>
                    {formatStatus(task.status)}
                </span>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <div className="flex flex-wrap gap-4 text-xs text-slate-400">
                    <span>Priority: {task.priority || 'Normal'}</span>
                    <span>Due: {task.due_date || 'Not set'}</span>
                </div>

                <div className="flex items-center gap-2">
                    {/* Delete Icon */}
                    <button
                        onClick={() => handleDeleteTask(task.id)}
                        title="Delete Task"
                        aria-label="Delete Task"
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-red-500/25 bg-red-500/10 text-red-400 transition-all duration-300 hover:scale-110 hover:bg-red-500/20 hover:shadow-lg hover:shadow-red-500/10"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="17"
                            height="17"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M3 6h18" />
                            <path d="M8 6V4h8v2" />
                            <path d="M19 6l-1 14H6L5 6" />
                            <path d="M10 11v5M14 11v5" />
                        </svg>
                    </button>

                    {/* Edit Icon */}
                    <button
                        onClick={() => setEditingTask(task)}
                        title="Edit Task"
                        aria-label="Edit Task"
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-indigo-500/25 bg-indigo-500/10 text-indigo-300 transition-all duration-300 hover:scale-110 hover:bg-indigo-500/20 hover:shadow-lg hover:shadow-indigo-500/10"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="17"
                            height="17"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M12 20h9" />
                            <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#090b18] text-white">
            <div className="flex min-h-screen">

                {/* Sidebar */}
                <aside className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-[#111426] p-6 md:flex">

                    <div className="mb-10 flex items-center gap-2.5 sm:gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-base font-bold text-white shadow-md shadow-indigo-500/20 sm:h-10 sm:w-10 sm:text-lg">
                            <CheckCircle2 size={25} />
                        </div>

                        <div className="min-w-0 text-left">
                            <h1 className="text-xl font-bold mb-1 leading-tight tracking-tight text-white ">
                                KaryaPrabandhak
                            </h1>
                            <p className="text-sm leading-snug text-slate-400 sm:text-xs">
                                Admin Workspace
                            </p>
                        </div>
                    </div>

                    <p className="text-xs mb-2 font-semibold uppercase tracking-widest text-slate-500">
                        Workspace
                    </p>

                    <nav className="space-y-2 mt-4 mb-5 flex-1 rounded-xl border border-white/10 bg-[#14182b] p-4">
                        <button
                            onClick={() => setActiveTab('dashboard')}
                            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${activeTab === 'dashboard'
                                ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20'
                                : 'text-slate-400 hover:bg-white/5 hover:text-white'
                                }`}
                        >
                            <span>▦</span> Dashboard
                        </button>

                        <button
                            onClick={() => setActiveTab('tasks')}
                            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${activeTab === 'tasks'
                                ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20'
                                : 'text-slate-400 hover:bg-white/5 hover:text-white'
                                }`}
                        >
                            <span>☷</span> My Tasks
                        </button>
                    </nav>

                    <div className="mt-auto rounded-xl border border-white/10 bg-[#14182b] p-4">
                        <p className="font-semibold">
                            {user?.name || 'User'}
                        </p>

                        <p className="mt-1 truncate text-xs text-slate-400">
                            {user?.email}
                        </p>

                        <button
                            onClick={handleLogout}
                            className="mt-4 w-full rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-300 transition hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-400"
                        >
                            Sign out
                        </button>
                    </div>
                </aside>

                {/* Main content */}
                <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">

                    {/* Dashboard tab */}
                    {activeTab === 'dashboard' && (
                        <>
                            <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <p className="text-sm text-slate-400">
                                        Your workspace
                                    </p>

                                    <h2 className="mt-2 mb-1 text-2xl font-bold sm:text-3xl">
                                        Good day, {user?.name?.split(' ')[0] || 'there'}! 👋
                                    </h2>

                                    <p className="mt-2 text-sm text-slate-400">
                                        Here's an overview of your productivity.
                                    </p>
                                </div>

                                <button
                                    onClick={() => setShowTaskForm(true)}
                                    className="rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-3 text-sm font-semibold shadow-lg shadow-indigo-500/20 transition hover:-translate-y-0.5 hover:shadow-indigo-500/40"
                                >
                                    + Create Task
                                </button>
                            </header>

                            {/* Statistics */}
                            <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                                {stats.map((stat, index) => (
                                    <div
                                        key={stat.title}
                                        style={{ animationDelay: `${index * 100}ms` }}
                                        className="animate-[fadeInUp_0.5s_ease_both] rounded-2xl border border-white/10 bg-[#14182b] p-6 transition duration-300 hover:-translate-y-1 hover:border-indigo-400/40"
                                    >
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm text-slate-400">
                                                {stat.title}
                                            </p>

                                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-xl text-indigo-300">
                                                {stat.icon}
                                            </span>
                                        </div>

                                        <h3 className="mt-5 text-3xl font-bold">
                                            {loading ? '...' : stat.value}
                                        </h3>

                                        <p className="mt-2 text-xs text-slate-500">
                                            Your current task overview
                                        </p>
                                    </div>
                                ))}
                            </section>

                            {/* Dashboard panels */}
                            <section className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-3">

                                <div className="rounded-2xl border border-white/10 bg-[#14182b] p-6 xl:col-span-2">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="text-lg font-semibold">
                                                Recent Tasks
                                            </h3>
                                            <p className="mt-1 text-sm text-slate-400">
                                                Keep track of your latest work.
                                            </p>
                                        </div>

                                        <button
                                            onClick={() => setActiveTab('tasks')}
                                            className="text-sm text-violet-400 hover:text-violet-300"
                                        >
                                            View all →
                                        </button>
                                    </div>

                                    <div className="mt-8 space-y-3">
                                        {loading ? (
                                            <p className="py-10 text-center text-slate-400">
                                                Loading tasks...
                                            </p>
                                        ) : error ? (
                                            <p className="py-10 text-center text-red-400">
                                                {error}
                                            </p>
                                        ) : tasks.length === 0 ? (
                                            <div className="rounded-xl border border-dashed border-white/10 py-12 text-center">
                                                <div className="text-4xl">☷</div>
                                                <p className="mt-4 font-medium">
                                                    No tasks yet
                                                </p>
                                                <p className="mt-2 text-sm text-slate-500">
                                                    Create your first task to get started.
                                                </p>
                                            </div>
                                        ) : (
                                            tasks.slice(0, 3).map(task => (
                                                <TaskCard key={task.id} task={task} />
                                            ))
                                        )}
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-indigo-500/15 to-violet-500/5 p-6">
                                    <h3 className="text-lg font-semibold">
                                        Your productivity
                                    </h3>

                                    <p className="mt-2 text-sm text-slate-400">
                                        Small steps lead to big achievements.
                                    </p>

                                    <div className="mt-8">
                                        <div className="mb-3 flex justify-between text-sm">
                                            <span className="text-slate-400">
                                                Completion rate
                                            </span>
                                            <span className="font-semibold">
                                                {completionRate}%
                                            </span>
                                        </div>

                                        <div className="h-2 overflow-hidden rounded-full bg-white/10">
                                            <div
                                                style={{ width: `${completionRate}%` }}
                                                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-700"
                                            />
                                        </div>
                                    </div>

                                    <div className="mt-10 rounded-xl border border-white/10 bg-[#111426]/70 p-4">
                                        <p className="text-sm font-semibold">
                                            Stay organized ✨
                                        </p>
                                        <p className="mt-2 text-xs leading-5 text-slate-400">
                                            Plan your tasks, set priorities and make progress every day.
                                        </p>
                                    </div>
                                </div>
                            </section>
                        </>
                    )}

                    {/* My Tasks tab */}
                    {activeTab === 'tasks' && (
                        <section>
                            <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <p className="text-sm text-slate-400">
                                        Workspace / My Tasks
                                    </p>

                                    <h2 className="mt-2 text-3xl font-bold">
                                        My Tasks
                                    </h2>

                                    <p className="mt-2 text-sm text-slate-400">
                                        Manage and track all your tasks in one place.
                                    </p>
                                </div>

                                <button
                                    onClick={() => setShowTaskForm(true)}
                                    className="rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-3 text-sm font-semibold shadow-lg shadow-indigo-500/20 transition hover:-translate-y-0.5"
                                >
                                    + Create Task
                                </button>
                            </header>

                            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <div className="rounded-xl border border-white/10 bg-[#14182b] p-4">
                                    <p className="text-sm text-slate-400">All Tasks</p>
                                    <p className="mt-2 text-2xl font-bold">{tasks.length}</p>
                                </div>

                                <div className="rounded-xl border border-white/10 bg-[#14182b] p-4">
                                    <p className="text-sm text-slate-400">In Progress</p>
                                    <p className="mt-2 text-2xl font-bold text-indigo-400">{inProgressTasks}</p>
                                </div>

                                <div className="rounded-xl border border-white/10 bg-[#14182b] p-4">
                                    <p className="text-sm text-slate-400">Completed</p>
                                    <p className="mt-2 text-2xl font-bold text-emerald-400">{completedTasks}</p>
                                </div>
                            </div>
                            

                            {/* Search and sorting controls */}
                            <div className="mb-6 flex flex-col gap-5">

                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                    <input
                                        type="text"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        placeholder="Search tasks by title..."
                                        className="w-full rounded-xl border border-white/10 bg-[#14182b] px-5 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-500 sm:max-w-md"
                                    />

                                    <select
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value)}
                                        className="rounded-xl border border-white/10 bg-[#14182b] px-5 py-3.5 text-sm text-slate-300 outline-none focus:border-indigo-500"
                                    >
                                        <option value="newest">Newest First</option>
                                        <option value="oldest">Oldest First</option>
                                        <option value="due_date">Due Date</option>
                                        <option value="priority">Priority: High to Low</option>
                                    </select>
                                </div>

                                {/* Status filter buttons */}
                                <div className="flex w-full flex-wrap justify-between items-center gap-3">
                                    <div className="flex flex-wrap gap-3">
                                        {[
                                            { label: 'All Tasks', value: 'all' },
                                            { label: 'To Do', value: 'todo' },
                                            { label: 'In Progress', value: 'in_progress' },
                                            { label: 'Completed', value: 'completed' },
                                        ].map((filter) => (
                                            <button
                                                key={filter.value}
                                                onClick={() => setStatusFilter(filter.value)}
                                                className={`rounded-full border px-5 py-2.5 text-sm font-medium transition-all duration-300 ${statusFilter === filter.value
                                                    ? 'border-indigo-500/40 bg-indigo-500/20 text-indigo-300 shadow-lg shadow-indigo-500/10'
                                                    : 'border-white/10 bg-[#14182b] text-slate-400 hover:border-indigo-500/30 hover:text-white'
                                                    }`}
                                            >
                                                {filter.label}
                                            </button>
                                        ))}
                                    </div>
                                    <p className="text-center text-sm text-slate-400">
                                        Showing {paginatedTasks.length} of {tasks.length} tasks
                                    </p>
                                </div>
                            </div>        
                            
                            {loading ? (
                                <p className="py-16 text-center text-slate-400">
                                    Loading your tasks...
                                </p>
                            ) : error ? (
                                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-center text-red-400">
                                    {error}
                                    <button
                                        onClick={fetchTasks}
                                        className="ml-3 underline"
                                    >
                                        Retry
                                    </button>
                                </div>
                            ) : paginatedTasks.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-white/10 bg-[#14182b] px-5 py-16 text-center">
                                    <div className="text-5xl">☷</div>
                                            <h3 className="mt-4 text-lg font-semibold">
                                                {tasks.length === 0
                                                    ? 'No tasks found'
                                                    : 'No matching tasks'}
                                            </h3>

                                            <p className="mt-2 text-sm text-slate-400">
                                                {tasks.length === 0
                                                    ? "You haven't created any tasks yet."
                                                    : 'Try changing your search or status filter.'}
                                            </p>
                                </div>
                            ) : ( <div className="mt-10 grid grid-cols-3 gap-4">
                                    {paginatedTasks.map((task) => (
                                        <TaskCard key={task.id} task={task} />
                                    ))}
                                                
                                </div>
                                
                            )}
                            {/* Pagination */}
                            {totalPages > 1 && (() => {
                                const windowSize = 4;
                                const maxStart = Math.max(1, totalPages - windowSize + 1);

                                // Move the 4-page window forward as currentPage reaches the end of the current window
                                let startPage = Math.max(1, currentPage - windowSize + 1);
                                if (currentPage <= windowSize) {
                                    startPage = 1;
                                }
                                startPage = Math.min(startPage, maxStart);

                                const endPage = Math.min(totalPages, startPage + windowSize - 1);
                                const pageNumbers = Array.from(
                                    { length: endPage - startPage + 1 },
                                    (_, idx) => startPage + idx
                                );

                                const showLeftEllipsis = startPage > 1;
                                const showRightEllipsis = endPage < totalPages;

                                return (
                                    <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                                        <button
                                            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                            disabled={currentPage === 1}
                                            className="rounded-xl border border-white/10 bg-[#14182b] px-4 py-2.5 text-sm text-slate-300 transition hover:border-indigo-500/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            ← Previous
                                        </button>

                                        {showLeftEllipsis && (
                                            <>
                                                <button
                                                    onClick={() => setCurrentPage(1)}
                                                    className="h-10 min-w-10 rounded-xl border border-white/10 bg-[#14182b] px-3 text-sm font-semibold text-slate-400 transition hover:border-indigo-500/40 hover:text-white"
                                                >
                                                    1
                                                </button>
                                                <span className="px-1 text-sm text-slate-500">...</span>
                                            </>
                                        )}

                                        {pageNumbers.map((page) => (
                                            <button
                                                key={page}
                                                onClick={() => setCurrentPage(page)}
                                                className={`h-10 min-w-10 rounded-xl px-3 text-sm font-semibold transition ${currentPage === page
                                                    ? "bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20"
                                                    : "border border-white/10 bg-[#14182b] text-slate-400 hover:border-indigo-500/40 hover:text-white"
                                                    }`}
                                            >
                                                {page}
                                            </button>
                                        ))}

                                        {showRightEllipsis && (
                                            <>
                                                <span className="px-1 text-sm text-slate-500">...</span>
                                                <button
                                                    onClick={() => setCurrentPage(totalPages)}
                                                    className="h-10 min-w-10 rounded-xl border border-white/10 bg-[#14182b] px-3 text-sm font-semibold text-slate-400 transition hover:border-indigo-500/40 hover:text-white"
                                                >
                                                    {totalPages}
                                                </button>
                                            </>
                                        )}

                                        <button
                                            onClick={() =>
                                                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                                            }
                                            disabled={currentPage === totalPages}
                                            className="rounded-xl border border-white/10 bg-[#14182b] px-4 py-2.5 text-sm text-slate-300 transition hover:border-indigo-500/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            Next →
                                        </button>
                                    </div>
                                );
                            })()}
                        </section>
                    )}
                </main>
            </div>
            {(showTaskForm || editingTask) && (
                <TaskForm
                    initialTask={editingTask}
                    onClose={() => {
                        setShowTaskForm(false);
                        setEditingTask(null);
                    }}
                    onTaskCreated={fetchTasks}
                />
            )}
        </div>
    );
};

export default Dashboard;
