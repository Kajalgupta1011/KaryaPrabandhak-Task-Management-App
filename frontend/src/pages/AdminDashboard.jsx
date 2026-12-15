import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getAdminUsers, getAllAdminTasks, getAdminAuditLogs, updateAdminTask } from '../api/adminApi';
import { CheckCircle2 } from 'lucide-react';
const AdminDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('overview');
    const [users, setUsers] = useState([]);
    const [usersLoading, setUsersLoading] = useState(false);
    const [usersError, setUsersError] = useState('');
    const [tasks, setTasks] = useState([]);
    const [tasksLoading, setTasksLoading] = useState(false);
    const [tasksError, setTasksError] = useState('');
    const [auditLogs, setAuditLogs] = useState([]);
    const [auditLoading, setAuditLoading] = useState(false);
    const [auditError, setAuditError] = useState('');
    const [taskSearch, setTaskSearch] = useState('');
    const [taskStatusFilter, setTaskStatusFilter] = useState('all');
    const [selectedTask, setSelectedTask] = useState(null);
    const [isEditingTask, setIsEditingTask] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const tasksPerPage = 6;

    const [editTaskForm, setEditTaskForm] = useState({
        title: '',
        description: '',
        status: 'todo',
        priority: 'medium',
        due_date: '',
    });

    const [isSavingTask, setIsSavingTask] = useState(false);

    const fetchAllTasks = async () => {
        setTasksLoading(true);
        setTasksError('');

        try {
            const response = await getAllAdminTasks();

            console.log('ADMIN TASK API RESPONSE:', response);

            const taskList = response?.data?.tasks ?? [];

            console.log('TASK LIST:', taskList);

            setTasks(taskList);
        } catch (error) {
            console.error('Failed to fetch admin tasks:', error);
            console.error('API ERROR RESPONSE:', error.response?.data);

            setTasksError(
                error.response?.data?.message || 'Unable to load tasks.'
            );
        } finally {
            setTasksLoading(false);
        }
    };
    const fetchUsers = async () => {
        setUsersLoading(true);
        setUsersError('');

        try {
            const response = await getAdminUsers();
            const userList = response?.data?.users ?? [];

            setUsers(userList);
        } catch (error) {
            console.error('Failed to fetch users:', error);
            setUsersError(
                error.response?.data?.message || 'Unable to load users.'
            );
        } finally {
            setUsersLoading(false);
        }
    };
    const fetchAuditLogs = async () => {
        setAuditLoading(true);
        setAuditError('');

        try {
            const response = await getAdminAuditLogs();
            console.log('AUDIT API RESPONSE:', response);
            const logs = response?.data?.logs ?? [];
            setAuditLogs(logs);
        } catch (error) {
            console.error('Failed to fetch audit logs:', error);
            setAuditError(
                error.response?.data?.message || 'Unable to load audit logs.'
            );
        } finally {
            setAuditLoading(false);
        }
    };
    const handleUpdateAdminTask = async (e) => {
        e.preventDefault();

        if (!selectedTask) return;

        setIsSavingTask(true);

        try {
            await updateAdminTask(selectedTask.id, {
                title: editTaskForm.title,
                description: editTaskForm.description,
                status: editTaskForm.status,
                priority: editTaskForm.priority,
                due_date: editTaskForm.due_date || null,
            });

            await fetchAllTasks();
            await fetchAuditLogs();
            setSelectedTask(null);
            setIsEditingTask(false);

            alert('Task updated successfully!');
        } catch (error) {
            console.error('Admin task update failed:', error);

            alert(
                error.response?.data?.message ||
                'Unable to update task. Please try again.'
            );
        } finally {
            setIsSavingTask(false);
        }
    };

    const handleStartEditingTask = () => {
        if (!selectedTask) return;

        setEditTaskForm({
            title: selectedTask.title || '',
            description: selectedTask.description || '',
            status: selectedTask.status || 'todo',
            priority: selectedTask.priority || 'medium',
            due_date: selectedTask.due_date
                ? String(selectedTask.due_date).slice(0, 10)
                : '',
        });

        setIsEditingTask(true);
    };

    useEffect(() => {
        if (activeTab === 'overview') {
            fetchUsers();
            fetchAllTasks();
            fetchAuditLogs();
        }
        if (activeTab === 'users') fetchUsers();
        if (activeTab === 'tasks') fetchAllTasks();
        if (activeTab === 'audit') fetchAuditLogs();
    }, [activeTab]);

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login', { replace: true });
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    const completedTasks = tasks.filter(
        (task) => task.status === 'completed'
    ).length;

    const pendingTasks = tasks.filter(
        (task) => task.status !== 'completed'
    ).length;

    const stats = [
        {
            title: 'Total Users',
            value: users.length,
            icon: '♙',
            color: 'text-violet-400',
        },
        {
            title: 'Total Tasks',
            value: tasks.length,
            icon: '▤',
            color: 'text-indigo-400',
        },
        {
            title: 'Completed Tasks',
            value: completedTasks,
            icon: <CheckCircle2 size={25} />,
            color: 'text-emerald-400',
        },
        {
            title: 'Pending Tasks',
            value: pendingTasks,
            icon: '◷',
            color: 'text-amber-400',
        },
    ];
    const filteredTasks = tasks.filter((task) => {
        const matchesSearch =
            task.title?.toLowerCase().includes(taskSearch.toLowerCase()) ||
            task.owner_name?.toLowerCase().includes(taskSearch.toLowerCase()) ||
            task.owner_email?.toLowerCase().includes(taskSearch.toLowerCase());

        const matchesStatus =
            taskStatusFilter === 'all' ||
            task.status === taskStatusFilter;

        return matchesSearch && matchesStatus;
    });
    const totalPages = Math.ceil(filteredTasks.length / tasksPerPage);
    const paginatedTasks = filteredTasks.slice(
        (currentPage - 1) * tasksPerPage,
        currentPage * tasksPerPage
    );
    // Audit log pagination
    const auditTotalPages = Math.ceil(auditLogs.length / tasksPerPage);
    const paginatedAuditLogs = auditLogs.slice(
        (currentPage - 1) * tasksPerPage,
        currentPage * tasksPerPage
    );
    const navItems = [
        { id: 'overview', label: 'Dashboard', icon: '▦' },
        { id: 'users', label: 'Manage Users', icon: '♙' },
        { id: 'tasks', label: 'All Tasks', icon: '☷' },
        { id: 'audit', label: 'Audit Logs', icon: '▤' },
    ];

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
                        Administration
                    </p>

                    <nav className="mt-4 mb-5 flex-1 space-y-2 rounded-xl border border-white/10 bg-[#14182b] p-4">
                        {navItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => setActiveTab(item.id)}
                                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${activeTab === item.id
                                    ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20'
                                    : 'text-slate-400 bg-white/5 hover:text-white'
                                    }`}
                            >
                                <span>{item.icon}</span>
                                {item.label}
                            </button>
                        ))}
                    </nav>

                    <div className="mt-auto rounded-xl border border-white/10 bg-[#14182b] p-4">
                        <p className="font-semibold">{user?.name || 'Admin'}</p>
                        <p className="mt-1 truncate text-xs text-slate-400">
                            {user?.email}
                        </p>
                        <span className="mt-3 inline-flex rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-xs text-violet-300">
                            Administrator
                        </span>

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

                    <header className="mb-10 text-left">
                        <p className="text-sm text-slate-400">
                            Administration / Workspace
                        </p>
                        <h2 className="mt-2 mb-1 text-2xl font-bold sm:text-3xl">
                            {activeTab === 'overview' && 'Admin Dashboard'}
                            {activeTab === 'users' && 'Manage Users'}
                            {activeTab === 'tasks' && 'All Tasks'}
                            {activeTab === 'audit' && 'Audit Logs'}
                        </h2>
                        <p className="mt-2 text-sm text-slate-400">
                            Manage and monitor your KaryaPrabandhak platform.
                        </p>
                    </header>

                    {/* Dashboard Overview */}
                    {activeTab === 'overview' && (
                        <section className="space-y-8">

                            {/* Welcome Section */}
                            <div className="rounded-2xl border border-indigo-400/20 bg-gradient-to-r from-indigo-600/20 via-violet-600/10 to-transparent p-6 sm:p-8">
                                <p className="text-sm font-medium text-indigo-300">
                                    ADMINISTRATOR WORKSPACE
                                </p>

                                <h3 className="mt-2 mb-2 text-2xl font-bold sm:text-3xl">
                                    Welcome back, {user?.name || 'Admin'}!
                                </h3>

                                <p className="text-sm text-slate-400">
                                    Here's an overview of your platform's current activity.
                                </p>
                            </div>

                            {/* Statistics Cards */}
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                                {stats.map((stat, index) => (
                                    <div
                                        key={stat.title}
                                        style={{ animationDelay: `${index * 100}ms` }}
                                        className="group rounded-2xl border border-white/10 bg-[#14182b] p-5 transition duration-300 hover:-translate-y-1 hover:border-indigo-400/40 hover:shadow-xl hover:shadow-indigo-500/10 animate-[fadeIn_0.5s_ease-out_both]"
                                    >
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-medium text-slate-400">
                                                {stat.title}
                                            </p>

                                            <span className={`flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 text-2xl ${stat.color}`}>
                                                {stat.icon}
                                            </span>
                                        </div>

                                        <h4 className="mt-3 mb-3 text-3xl font-bold text-white">
                                            {stat.value}
                                        </h4>

                                        <p className="text-xs text-slate-500">
                                            Platform overview
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {/* Quick Information */}
                            <div className="grid grid-cols-1 gap-5 lg:grid-cols-1">

                                <div className="rounded-2xl border border-white/10 bg-[#14182b] p-6">
                                    <h3 className="text-lg font-semibold">Task Completion</h3>

                                    <div className="mt-3 mb-3 h-3 overflow-hidden rounded-full bg-white/10">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-700"
                                            style={{
                                                width: `${tasks.length
                                                    ? (completedTasks / tasks.length) * 100
                                                    : 0}%`
                                            }}
                                        />
                                    </div>

                                    <p className="mt-3 mb-3 text-sm text-slate-400">
                                        {tasks.length
                                            ? `${Math.round((completedTasks / tasks.length) * 100)}% of tasks completed`
                                            : 'No tasks available yet.'}
                                    </p>
                                </div>

                            </div>
                            {/* Recent Activities */}
                            <div className="rounded-2xl text-left border border-white/10 bg-[#14182b] p-6">

                                <div className="mb-6 flex items-center justify-between">
                                    <div>
                                        <h3 className="text-lg font-semibold text-white">
                                            Recent Activities
                                        </h3>
                                        <p className="mt-1 text-sm text-slate-400">
                                            Latest platform activity.
                                        </p>
                                    </div>

                                    <button
                                        onClick={() => setActiveTab('audit')}
                                        className="rounded-lg border border-indigo-400/20 bg-indigo-500/10 px-4 py-2 text-sm font-medium text-indigo-300 transition hover:bg-indigo-500/20"
                                    >
                                        View All
                                    </button>
                                </div>

                                {auditLoading ? (
                                    <p className="py-6 text-center text-slate-400">
                                        Loading activities...
                                    </p>
                                ) : auditError ? (
                                    <p className="py-6 text-center text-red-400">
                                        {auditError}
                                    </p>
                                ) : auditLogs.length === 0 ? (
                                    <p className="py-6 text-center text-slate-400">
                                        No recent activities found.
                                    </p>
                                ) : (
                                    <div className="space-y-4">
                                        {auditLogs.slice(0, 5).map((log) => (
                                            <div
                                                key={log.id}
                                                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-4 transition hover:bg-white/5"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-300">
                                                        ◈
                                                    </div>

                                                    <div>
                                                        <p className="text-sm font-semibold text-white">
                                                            {log.action?.replaceAll('_', ' ')}
                                                        </p>
                                                        <p className="mt-1 text-xs text-slate-400">
                                                            {log.actor_name || 'System'} · {log.entity_type}
                                                        </p>
                                                    </div>
                                                </div>

                                                <span className="text-xs text-slate-500">
                                                    {log.created_at
                                                        ? new Date(log.created_at).toLocaleString()
                                                        : '—'}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </section>
                    )}

                    {/* Manage Users */}
                    {activeTab === 'users' && (
                        <section className="rounded-2xl border border-white/10 bg-[#14182b] p-6">

                            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                                <div className="text-left">
                                    <h3 className="text-xl mb-1 font-semibold">User Management</h3>
                                    <p className="mt-1 text-sm text-slate-400">
                                        View all registered platform users.
                                    </p>
                                </div>

                                <button
                                    onClick={fetchUsers}
                                    disabled={usersLoading}
                                    className="rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-2.5 text-sm font-semibold transition hover:opacity-90 disabled:opacity-50"
                                >
                                    {usersLoading ? 'Refreshing...' : 'Refresh Users'}
                                </button>
                            </div>

                            {usersLoading ? (
                                <p className="py-10 text-center text-slate-400">
                                    Loading users...
                                </p>
                            ) : usersError ? (
                                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                                    {usersError}
                                </div>
                            ) : users.length === 0 ? (
                                <p className="py-10 text-center text-slate-400">
                                    No users found.
                                </p>
                            ) : (
                                <>
                                    <p className="mb-4 text-sm text-slate-400">
                                        Total registered users: {users.length}
                                    </p>

                                    <div className="overflow-x-auto">
                                        <table className="w-full min-w-[600px] text-left text-sm">
                                            <thead>
                                                <tr className="border-b border-white/10 text-slate-400">
                                                    <th className="px-4 py-4">ID</th>
                                                    <th className="px-4 py-4">Name</th>
                                                    <th className="px-4 py-4">Email</th>
                                                    <th className="px-4 py-4">Role</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {users.map((item) => (
                                                    <tr
                                                        key={item.id}
                                                        className="border-b border-white/5 transition hover:bg-white/5"
                                                    >
                                                        <td className="px-4 py-4 text-slate-400">
                                                            #{item.id}
                                                        </td>

                                                        <td className="px-4 py-4 font-medium text-white">
                                                            {item.name}
                                                        </td>

                                                        <td className="px-4 py-4 text-slate-400">
                                                            {item.email}
                                                        </td>

                                                        <td className="px-4 py-4">
                                                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${Number(item.role_id) === 1
                                                                ? 'bg-violet-500/15 text-violet-300'
                                                                : 'bg-indigo-500/15 text-indigo-300'
                                                                }`}>
                                                                {Number(item.role_id) === 1 ? 'Admin' : 'User'}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </>
                            )}
                        </section>
                    )}

                    {/* All Tasks */}
                    {activeTab === 'tasks' && (
                        <section className="rounded-2xl border border-white/10 bg-[#14182b] p-6">
                            <div className="mb-6 text-left flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <h3 className="text-xl mb-1 font-semibold">All Platform Tasks</h3>
                                    <p className=" text-sm text-slate-400">
                                        Monitor tasks created by all registered users.
                                    </p>
                                </div>

                                <button
                                    onClick={fetchAllTasks}
                                    disabled={tasksLoading}
                                    className="rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-2.5 text-sm font-semibold transition hover:opacity-90 disabled:opacity-50"
                                >
                                    {tasksLoading ? 'Refreshing...' : 'Refresh Tasks'}
                                </button>
                            </div>

                            {/* Task Search and Filters */}
                            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

                                <div className="relative">
                                    <input
                                        type="text"
                                        value={taskSearch}
                                        onChange={(e) => setTaskSearch(e.target.value)}
                                        placeholder="Search task or owner..."
                                        className="w-full rounded-xl border border-white/10 bg-[#090b18] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-500"
                                    />
                                </div>

                                <select
                                    value={taskStatusFilter}
                                    onChange={(e) => setTaskStatusFilter(e.target.value)}
                                    className="rounded-xl border border-white/10 bg-[#090b18] px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                                >
                                    <option value="all">All Statuses</option>
                                    <option value="todo">To Do</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="completed">Completed</option>
                                </select>

                            </div>

                            {tasksLoading ? (
                                <p className="py-10 text-center text-slate-400">
                                    Loading tasks...
                                </p>
                            ) : tasksError ? (
                                <p className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                                    {tasksError}
                                </p>
                            ) : paginatedTasks.length === 0 ? (
                                <p className="py-10 text-center text-slate-400">
                                    No matching tasks found.
                                </p>
                            ) : (
                                <>
                                    <p className="mb-4 text-sm text-slate-400">
                                        Showing {paginatedTasks.length} of {tasks.length} tasks
                                    </p>

                                    <div className="overflow-x-auto">
                                        <table className="w-full min-w-[850px] text-left text-sm">
                                            <thead>
                                                <tr className="border-b border-white/10 text-slate-400">
                                                    <th className="px-4 py-4">Task</th>
                                                    <th className="px-4 py-4">Owner</th>
                                                    <th className="px-4 py-4">Priority</th>
                                                    <th className="px-4 py-4">Status</th>
                                                    <th className="px-4 py-4">Due Date</th>
                                                    <th className="px-4 py-4">Action</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {paginatedTasks.map((task) => (
                                                    <tr
                                                        key={task.id}
                                                        className="border-b border-white/5 transition hover:bg-white/5"
                                                    >
                                                        <td className="px-4 py-4">
                                                            <p className="font-semibold text-white">
                                                                {task.title}
                                                            </p>
                                                            <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                                                                {task.description || 'No description'}
                                                            </p>
                                                        </td>

                                                        <td className="px-4 py-4">
                                                            <p className="text-white">
                                                                {task.owner_name || 'Unknown'}
                                                            </p>
                                                            <p className="mt-1 text-xs text-slate-500">
                                                                {task.owner_email || ''}
                                                            </p>
                                                        </td>

                                                        <td className="px-4 py-4 capitalize text-slate-300">
                                                            {task.priority}
                                                        </td>

                                                        <td className="px-4 py-4">
                                                            <span className="rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-300">
                                                                {task.status?.replace('_', ' ')}
                                                            </span>
                                                        </td>

                                                        <td className="px-4 py-4 text-slate-400">
                                                            {task.due_date || '—'}
                                                        </td>
                                                        <td className="px-4 py-4">
                                                            <button
                                                                onClick={() => setSelectedTask(task)}
                                                                className="rounded-lg border border-indigo-400/20 bg-indigo-500/10 px-3 py-2 text-xs font-semibold text-indigo-300 transition hover:bg-indigo-500/20"
                                                            >
                                                                View Details
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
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
                                </>
                            )}
                        </section>
                    )}

                    {/* Admin Task Details Modal */}

                    {selectedTask && (
                        <div
                            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
                            onClick={() => {
                                setSelectedTask(null);
                                setIsEditingTask(false);
                            }}
                        >
                            <div
                                className="w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-[fadeIn_0.2s_ease-out] rounded-2xl border border-white/10 bg-[#14182b] p-6 shadow-2xl shadow-indigo-500/10 sm:p-8"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
                                            {isEditingTask ? 'Edit Task' : 'Task Details'}
                                        </p>

                                        <h3 className="mt-2 text-2xl font-bold text-white">
                                            {isEditingTask ? 'Update Task' : selectedTask.title}
                                        </h3>
                                    </div>

                                    <button
                                        onClick={() => {
                                            setSelectedTask(null);
                                            setIsEditingTask(false);
                                        }}
                                        className="rounded-lg border border-white/10 px-3 py-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
                                        aria-label="Close task details"
                                    >
                                        ✕
                                    </button>
                                </div>

                                {isEditingTask ? (
                                    <form onSubmit={handleUpdateAdminTask} className="mt-7 space-y-5">

                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-slate-300">
                                                Task Title
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={editTaskForm.title}
                                                onChange={(e) =>
                                                    setEditTaskForm({
                                                        ...editTaskForm,
                                                        title: e.target.value,
                                                    })
                                                }
                                                className="w-full rounded-xl border border-white/10 bg-[#0d1020] px-4 py-3 text-white outline-none focus:border-indigo-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-slate-300">
                                                Description
                                            </label>
                                            <textarea
                                                rows="4"
                                                value={editTaskForm.description}
                                                onChange={(e) =>
                                                    setEditTaskForm({
                                                        ...editTaskForm,
                                                        description: e.target.value,
                                                    })
                                                }
                                                className="w-full rounded-xl border border-white/10 bg-[#0d1020] px-4 py-3 text-white outline-none focus:border-indigo-500"
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                            <div>
                                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                                    Status
                                                </label>
                                                <select
                                                    value={editTaskForm.status}
                                                    onChange={(e) =>
                                                        setEditTaskForm({
                                                            ...editTaskForm,
                                                            status: e.target.value,
                                                        })
                                                    }
                                                    className="w-full rounded-xl border border-white/10 bg-[#0d1020] px-4 py-3 text-white outline-none focus:border-indigo-500"
                                                >
                                                    <option value="todo">To Do</option>
                                                    <option value="in_progress">In Progress</option>
                                                    <option value="completed">Completed</option>
                                                </select>
                                            </div>

                                            <div>
                                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                                    Priority
                                                </label>
                                                <select
                                                    value={editTaskForm.priority}
                                                    onChange={(e) =>
                                                        setEditTaskForm({
                                                            ...editTaskForm,
                                                            priority: e.target.value,
                                                        })
                                                    }
                                                    className="w-full rounded-xl border border-white/10 bg-[#0d1020] px-4 py-3 text-white outline-none focus:border-indigo-500"
                                                >
                                                    <option value="low">Low</option>
                                                    <option value="medium">Medium</option>
                                                    <option value="high">High</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-slate-300">
                                                Due Date
                                            </label>
                                            <input
                                                type="date"
                                                value={editTaskForm.due_date}
                                                onChange={(e) =>
                                                    setEditTaskForm({
                                                        ...editTaskForm,
                                                        due_date: e.target.value,
                                                    })
                                                }
                                                className="w-full rounded-xl border border-white/10 bg-[#0d1020] px-4 py-3 text-white outline-none focus:border-indigo-500"
                                            />
                                        </div>

                                        <div className="flex justify-end gap-3 pt-3">
                                            <button
                                                type="button"
                                                onClick={() => setIsEditingTask(false)}
                                                disabled={isSavingTask}
                                                className="rounded-xl border border-white/10 px-5 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/10 disabled:opacity-50"
                                            >
                                                Cancel
                                            </button>

                                            <button
                                                type="submit"
                                                disabled={isSavingTask}
                                                className="rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {isSavingTask ? 'Saving...' : 'Save Changes'}
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <>
                                        <div className="mt-7 space-y-5">
                                            <div>
                                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                                    Description
                                                </p>
                                                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-300">
                                                    {selectedTask.description || 'No description provided.'}
                                                </p>
                                            </div>

                                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                                <div className="rounded-xl border border-white/5 bg-white/[0.03] p-4">
                                                    <p className="text-xs text-slate-500">Task Owner</p>
                                                    <p className="mt-2 font-semibold text-white">
                                                        {selectedTask.owner_name || 'Unknown'}
                                                    </p>
                                                    <p className="mt-1 break-all text-xs text-slate-400">
                                                        {selectedTask.owner_email || '—'}
                                                    </p>
                                                </div>

                                                <div className="rounded-xl border border-white/5 bg-white/[0.03] p-4">
                                                    <p className="text-xs text-slate-500">Priority</p>
                                                    <p className="mt-2 font-semibold capitalize text-white">
                                                        {selectedTask.priority || '—'}
                                                    </p>
                                                </div>

                                                <div className="rounded-xl border border-white/5 bg-white/[0.03] p-4">
                                                    <p className="text-xs text-slate-500">Status</p>
                                                    <p className="mt-2 font-semibold capitalize text-indigo-300">
                                                        {selectedTask.status?.replaceAll('-', ' ') || '—'}
                                                    </p>
                                                </div>

                                                <div className="rounded-xl border border-white/5 bg-white/[0.03] p-4">
                                                    <p className="text-xs text-slate-500">Due Date</p>
                                                    <p className="mt-2 font-semibold text-white">
                                                        {selectedTask.due_date || 'No due date'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-8 flex justify-end gap-3">
                                            <button
                                                onClick={handleStartEditingTask}
                                                className="rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
                                            >
                                                Edit Task
                                            </button>

                                            <button
                                                onClick={() => setSelectedTask(null)}
                                                className="rounded-xl border border-white/10 px-6 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/10"
                                            >
                                                Close
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    )}


                    {/* Audit Logs Section */}
                    {activeTab === 'audit' && (
                        <div className="space-y-6">

                            <div className="flex items-center justify-between">
                                <div className="text-left">
                                    <h2 className="text-2xl font-bold text-white">
                                        System Audit Logs
                                    </h2>
                                    <p className="mt-1 text-sm text-gray-400">
                                        Track administrative activities and system changes.
                                    </p>
                                </div>

                                <button
                                    onClick={fetchAuditLogs}
                                    disabled={auditLoading}
                                    className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
                                >
                                    {auditLoading ? 'Refreshing...' : 'Refresh'}
                                </button>
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-[#14182b] p-5">

                                <div className="mb-5 text-left flex items-center justify-between">
                                    <h3 className="font-semibold text-white">
                                        Recent Activities
                                    </h3>

                                    <span className="text-sm text-gray-400">
                                        {auditLogs.length} records
                                    </span>
                                </div>

                                {auditLoading ? (
                                    <p className="py-8 text-center text-gray-400">
                                        Loading audit logs...
                                    </p>
                                ) : auditError ? (
                                    <p className="py-8 text-center text-red-400">
                                        {auditError}
                                    </p>
                                ) : auditLogs.length === 0 ? (
                                    <p className="py-8 text-center text-gray-400">
                                        No audit activities found yet.
                                    </p>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-sm">
                                            <thead>
                                                <tr className="border-b border-white/10 text-gray-400">
                                                    <th className="px-4 py-3">ID</th>
                                                    <th className="px-4 py-3">Performed By</th>
                                                    <th className="px-4 py-3">Action</th>
                                                    <th className="px-4 py-3">Entity</th>
                                                    <th className="px-4 py-3">Entity ID</th>
                                                    <th className="px-4 py-3">Date</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {paginatedAuditLogs.map((log) => (
                                                    <tr
                                                        key={log.id}
                                                        className="border-b border-white/5 text-gray-300 transition hover:bg-white/5"
                                                    >
                                                        <td className="px-4 py-4">{log.id}</td>

                                                        <td className="px-4 py-4">
                                                            {log.actor_name || 'System'}
                                                        </td>

                                                        <td className="px-4 py-4">
                                                            {log.action}
                                                        </td>

                                                        <td className="px-4 py-4">
                                                            {log.entity_type}
                                                        </td>

                                                        <td className="px-4 py-4">
                                                            {log.entity_id || '—'}
                                                        </td>

                                                        <td className="px-4 py-4 whitespace-nowrap">
                                                            {log.created_at
                                                                ? new Date(log.created_at).toLocaleString()
                                                                : '—'}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                        {/* Pagination */}
                                        {auditTotalPages > 1 && (() => {
                                            const windowSize = 4;
                                            const maxStart = Math.max(1, auditTotalPages - windowSize + 1);

                                            // Move the 4-page window forward as currentPage reaches the end of the current window
                                            let startPage = Math.max(1, currentPage - windowSize + 1);
                                            if (currentPage <= windowSize) {
                                                startPage = 1;
                                            }
                                            startPage = Math.min(startPage, maxStart);

                                            const endPage = Math.min(auditTotalPages, startPage + windowSize - 1);
                                            const pageNumbers = Array.from(
                                                { length: endPage - startPage + 1 },
                                                (_, idx) => startPage + idx
                                            );

                                            const showLeftEllipsis = startPage > 1;
                                            const showRightEllipsis = endPage < auditTotalPages;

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
                                                                onClick={() => setCurrentPage(auditTotalPages)}
                                                                className="h-10 min-w-10 rounded-xl border border-white/10 bg-[#14182b] px-3 text-sm font-semibold text-slate-400 transition hover:border-indigo-500/40 hover:text-white"
                                                            >
                                                                {auditTotalPages}
                                                            </button>
                                                        </>
                                                    )}

                                                    <button
                                                        onClick={() =>
                                                            setCurrentPage((prev) => Math.min(prev + 1, auditTotalPages))
                                                        }
                                                        disabled={currentPage === auditTotalPages}
                                                        className="rounded-xl border border-white/10 bg-[#14182b] px-4 py-2.5 text-sm text-slate-300 transition hover:border-indigo-500/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        Next →
                                                    </button>
                                                </div>
                                            );
                                        })()}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}


                </main>
            </div>
        </div>
    );
};

export default AdminDashboard;
