'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../components/Navbar';
import { encryptPayload, decryptPayload } from '@/lib/clientUtils';

export default function Dashboard() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [userLoading, setUserLoading] = useState(true);
    const [filters, setFilters] = useState({ status: '', search: '', page: 1 });
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [pagination, setPagination] = useState({ total: 0, pages: 0 });
    const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });

    // Modals
    const [showModal, setShowModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    const [editingTask, setEditingTask] = useState(null);
    const [deletingTaskId, setDeletingTaskId] = useState(null);

    const [taskForm, setTaskForm] = useState({ title: '', description: '', status: 'pending' });
    const router = useRouter();

    // Debounce search effect
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(filters.search);
        }, 300);
        return () => clearTimeout(timer);
    }, [filters.search]);

    useEffect(() => {
        fetchUser();
    }, []);

    useEffect(() => {
        fetchTasks();
    }, [filters.status, filters.page, debouncedSearch]);


    const fetchUser = async () => {
        setUserLoading(true);
        try {
            const res = await fetch('/api/auth/me');
            if (res.status === 401) return router.push('/login');

            const data = await res.json();
            if (data.success) {
                setUser(data.user);
            }
        } catch (err) {
            console.error('Failed to fetch user', err);
        } finally {
            setUserLoading(false);
        }
    };

    const fetchTasks = async () => {
        setLoading(true);
        try {
            const params = { ...filters, search: debouncedSearch };
            const query = new URLSearchParams(params).toString();
            const res = await fetch(`/api/tasks?${query}`);

            if (res.status === 401) return router.push('/login');
            if (!res.ok) throw new Error('Failed to fetch tasks');

            const result = await res.json();

            if (result.success) {
                const taskList = result.encryptedData
                    ? decryptPayload(result.encryptedData)
                    : result.data;

                setTasks(taskList || []);
                setPagination(result.pagination);
                if (result.stats) setStats(result.stats);
            }
        } catch (err) {
            console.error('Fetch tasks failed', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateOrUpdate = async (e) => {
        e.preventDefault();
        const encryptedData = encryptPayload(taskForm);

        try {
            const url = editingTask ? `/api/tasks/${editingTask._id}` : '/api/tasks';
            const method = editingTask ? 'PUT' : 'POST';
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ encryptedData }),
            });

            if (res.ok) {
                setShowModal(false);
                setEditingTask(null);
                setTaskForm({ title: '', description: '', status: 'pending' });
                fetchTasks();
            }
        } catch (err) {
            console.error('Submission failed', err);
        }
    };

    const confirmDelete = (id) => {
        setDeletingTaskId(id);
        setShowDeleteModal(true);
    };

    const deleteTask = async () => {
        if (!deletingTaskId) return;
        try {
            await fetch(`/api/tasks/${deletingTaskId}`, { method: 'DELETE' });
            setShowDeleteModal(false);
            setDeletingTaskId(null);
            fetchTasks();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="h-screen bg-[#fcfcfc] flex font-sans text-gray-900 overflow-hidden">

            {/* Sidebar - Designer Structural Approach */}
            <aside className="fixed inset-y-0 left-0 w-64 border-r border-gray-100 bg-white hidden lg:flex flex-col p-8">
                <div className="mb-12">
                    <h2 className="text-sm font-bold tracking-tight text-gray-900 uppercase">Task Management</h2>
                </div>

                <nav className="flex-1 space-y-2">
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="w-full text-left px-4 py-2 text-sm font-semibold text-gray-900 bg-gray-50 rounded-lg shadow-sm"
                    >
                        My Workspace
                    </button>
                </nav>

                <div className="pt-8 border-t border-gray-100 mt-auto">
                    {userLoading ? (
                        <div className="flex items-center gap-3 animate-pulse">
                            <div className="w-8 h-8 rounded-full bg-gray-100"></div>
                            <div className="space-y-2">
                                <div className="h-2.5 bg-gray-100 rounded w-20"></div>
                                <div className="h-2 bg-gray-50 rounded w-28"></div>
                            </div>
                        </div>
                    ) : user && (
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-black flex items-center justify-center text-white text-[11px] font-semibold">
                                {user.name?.[0]?.toUpperCase()}
                            </div>
                            <div className="overflow-hidden">
                                <p className="text-xs font-semibold text-gray-900 truncate tracking-tight">{user.name}</p>
                                <p className="text-[10px] text-gray-400 font-normal truncate">{user.email}</p>
                            </div>
                        </div>
                    )}
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 lg:pl-64 flex flex-col h-full overflow-y-auto no-scrollbar">
                <Navbar user={user} loading={userLoading} />

                <main className="p-10 max-w-6xl mx-auto w-full flex-1 flex flex-col min-h-[calc(100vh-56px)]">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-12">
                        <div>
                            <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">Overview</h1>
                            <p className="text-[13px] text-gray-500 mt-1">Manage and track your workspace tasks.</p>
                        </div>
                        <button
                            onClick={() => { setShowModal(true); setEditingTask(null); setTaskForm({ title: '', description: '', status: 'pending' }); }}
                            className="px-5 py-2.5 bg-black text-white text-[12px] font-medium rounded-lg hover:bg-gray-800 transition-colors shadow-sm"
                        >
                            Add task
                        </button>
                    </div>

                    {/* Quick Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                        {[
                            { label: 'Total', value: stats.total },
                            { label: 'Pending', value: stats.pending },
                            { label: 'In Progress', value: stats.inProgress },
                            { label: 'Completed', value: stats.completed }
                        ].map((stat, i) => (
                            <div key={i} className="bg-white border border-gray-100 p-6 rounded-xl h-[100px] flex flex-col justify-center">
                                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">{stat.label}</p>
                                {loading ? (
                                    <div className="h-8 w-16 bg-gray-100 rounded animate-pulse"></div>
                                ) : (
                                    <p className="text-2xl font-semibold text-gray-900 leading-none">{stat.value || 0}</p>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Search & Filters */}
                    <div className="flex flex-col sm:flex-row gap-4 mb-8 items-center">
                        <div className="relative flex-1 w-full">
                            <input
                                type="text"
                                placeholder="Search tasks..."
                                value={filters.search}
                                onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
                                className="w-full pl-4 pr-10 py-2 border-gray-200 bg-white rounded-lg text-sm shadow-sm"
                            />
                        </div>
                        <div className="flex gap-1 p-1 bg-gray-50 border border-gray-100 rounded-lg">
                            {['', 'pending', 'in-progress', 'completed'].map((s) => (
                                <button
                                    key={s}
                                    onClick={() => setFilters({ ...filters, status: s, page: 1 })}
                                    className={`px-4 py-1.5 text-[11px] font-medium rounded-md transition-all ${filters.status === s
                                        ? 'bg-white text-gray-900 shadow-sm border border-gray-100'
                                        : 'text-gray-400 hover:text-gray-600'
                                        }`}
                                >
                                    {s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All'}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Table Area - Fully Expanded */}
                    <div className="bg-white border border-gray-100 rounded-xl shadow-sm">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-gray-50/30 border-b border-gray-100">
                                    <th className="px-6 py-4 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Description</th>
                                    <th className="px-6 py-4 text-[11px] font-semibold text-gray-400 uppercase tracking-wider text-center">Date</th>
                                    <th className="px-6 py-4 text-[11px] font-semibold text-gray-400 uppercase tracking-wider text-center">Status</th>
                                    <th className="px-6 py-4 text-[11px] font-semibold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {loading ? (
                                    [...Array(5)].map((_, i) => (
                                        <tr key={i} className="animate-pulse">
                                            <td className="px-6 py-5">
                                                <div className="h-4 bg-gray-100 rounded w-48 mb-2"></div>
                                                <div className="h-3 bg-gray-50 rounded w-32"></div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="h-4 bg-gray-100 rounded w-20 mx-auto mb-1"></div>
                                                <div className="h-3 bg-gray-50 rounded w-12 mx-auto"></div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="h-5 bg-gray-50 rounded w-16 mx-auto"></div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="flex justify-end gap-3">
                                                    <div className="h-8 w-8 bg-gray-50 rounded-lg"></div>
                                                    <div className="h-8 w-8 bg-gray-50 rounded-lg"></div>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : tasks.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-20 text-center text-sm text-gray-400">No tasks found. Create one to get started.</td>
                                    </tr>
                                ) : (
                                    tasks.map((task) => (
                                        <tr key={task._id} className="hover:bg-gray-50/50 transition-colors group">
                                            <td className="px-6 py-5">
                                                <div className="text-[14px] font-medium text-gray-900">{task.title}</div>
                                                <div className="text-[12px] text-gray-400 mt-0.5 max-w-sm truncate">{task.description || 'No notes.'}</div>
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <div className="text-[12px] text-gray-500 font-medium">
                                                    {new Date(task.createdAt).toLocaleDateString(undefined, {
                                                        month: 'short',
                                                        day: 'numeric',
                                                        year: 'numeric'
                                                    })}
                                                </div>
                                                <div className="text-[10px] text-gray-400 mt-0.5 font-normal">
                                                    {new Date(task.createdAt).toLocaleTimeString(undefined, {
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${task.status === 'completed' ? 'text-green-600 bg-green-50 border-green-100' :
                                                    task.status === 'in-progress' ? 'text-blue-600 bg-blue-50 border-blue-100' :
                                                        'text-gray-500 bg-gray-50 border-gray-100'
                                                    }`}>
                                                    {task.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 text-right">
                                                <div className="flex justify-end gap-3">
                                                    <button
                                                        onClick={() => { setEditingTask(task); setTaskForm(task); setShowModal(true); }}
                                                        className="p-2 text-gray-400 hover:text-gray-900 transition-colors rounded-lg hover:bg-gray-50"
                                                        title="Edit task"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                                    </button>
                                                    <button
                                                        onClick={() => confirmDelete(task._id)}
                                                        className="p-2 text-gray-400 hover:text-red-600 transition-colors rounded-lg hover:bg-red-50"
                                                        title="Delete task"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Task Spacer for clean bottom flow */}
                    <div className="h-20"></div>
                </main>
            </div>

            {/* Task Modal (Edit/Add) - Flat & Simple */}
            {showModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/10 p-4">
                    <div className="bg-white border border-gray-200 w-full max-w-md rounded-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="text-sm font-medium text-gray-900">
                                {editingTask ? 'Edit task' : 'Create task'}
                            </h3>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-gray-400 hover:text-gray-900 transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                        <form onSubmit={handleCreateOrUpdate} className="p-6 space-y-5">
                            <div className="space-y-1.5">
                                <label className="text-[12px] text-gray-400 font-medium">Title</label>
                                <input
                                    type="text"
                                    required
                                    value={taskForm.title}
                                    onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                                    className="w-full text-sm border-gray-200 focus:border-gray-900 rounded-md h-10 px-3 transition-all outline-none"
                                    placeholder="Task title"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[12px] text-gray-400 font-medium">Notes</label>
                                <textarea
                                    value={taskForm.description}
                                    onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                                    className="w-full text-sm h-32 resize-none border-gray-200 focus:border-gray-900 rounded-md p-3 transition-all outline-none"
                                    placeholder="Write notes..."
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[12px] text-gray-400 font-medium">Status</label>
                                <div className="flex gap-2">
                                    {['pending', 'in-progress', 'completed'].map((s) => (
                                        <button
                                            key={s}
                                            type="button"
                                            onClick={() => setTaskForm({ ...taskForm, status: s })}
                                            className={`flex-1 py-1.5 text-[11px] font-medium rounded-md border transition-all ${taskForm.status === s
                                                ? 'bg-gray-900 border-gray-900 text-white'
                                                : 'bg-white border-gray-100 text-gray-400 hover:text-gray-900'
                                                }`}
                                        >
                                            {s.charAt(0).toUpperCase() + s.slice(1).replace('-', ' ')}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 py-2 text-sm font-medium text-gray-400 hover:text-gray-900"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-2 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-black transition-all"
                                >
                                    {editingTask ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Task Delete Confirmation - Flat & Direct */}
            {showDeleteModal && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/10 p-4">
                    <div className="bg-white border border-gray-200 w-full max-w-sm rounded-md p-8 text-center">
                        <div className="w-10 h-10 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </div>
                        <h3 className="text-base font-medium text-gray-900 mb-1">Delete task?</h3>
                        <p className="text-sm text-gray-400 mb-6">
                            This cannot be undone. Data will be removed forever.
                        </p>
                        <div className="flex flex-col gap-2">
                            <button
                                onClick={deleteTask}
                                className="w-full py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700"
                            >
                                Delete
                            </button>
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className="w-full py-2 text-sm text-gray-400 hover:text-gray-900"
                            >
                                Keep it
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
