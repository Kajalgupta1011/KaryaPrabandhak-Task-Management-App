
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    ArrowRight,
    CheckCircle2,
    LockKeyhole,
    Mail,
    Sparkles,
    Eye,
    EyeOff,
    CalendarDays,
    ListTodo,
    TrendingUp,
    CircleCheck,
    User,
    UserPlus,
    LoaderCircle,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { registerUser } from '../api/authApi';

const Login = () => {
    const {
        login,
        loading,
        sessionExpired,
        setSessionExpired,
    } = useAuth();
    const navigate = useNavigate();
    
    // const [activeTab, setActiveTab] = useState('login');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    });

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [registerLoading, setRegisterLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const location = useLocation();

    const activeTab = location.pathname === '/register'
        ? 'register'
        : 'login';

    const switchTab = (tab) => {
        navigate(tab === 'register' ? '/register' : '/login');
        setError('');
        setSuccess('');
        setShowPassword(false);
        setShowConfirmPassword(false);
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            await login({
                email: formData.email,
                password: formData.password,
            });

            navigate('/dashboard', { replace: true });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to sign in. Please check your credentials.'
            );
        }
    };


    const handleRegister = async (e) => {
        e.preventDefault();

        setError('');
        setSuccess('');

        const name = formData.name.trim();
        const email = formData.email.trim();
        const password = formData.password;

        if (password !== formData.confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        if (password.length < 8) {
            setError('Password must be at least 8 characters.');
            return;
        }

        setRegisterLoading(true);

        try {
            // First: Register the user
            await registerUser({ name, email, password });

            // Second: Automatically log in
            try {
                await login({ email, password });

                // Third: Redirect after authentication succeeds
                navigate('/dashboard', { replace: true });

            } catch (loginError) {
                console.error('Automatic login failed:', loginError);

                setSuccess('Account created successfully! Please sign in.');
                setError('');
                setFormData(prev => ({
                    ...prev,
                    password: '',
                    confirmPassword: '',
                }));
            }

        } catch (registerError) {
            console.error('Registration failed:', registerError);

            setError(
                registerError.response?.data?.message ||
                'Registration failed. Please try again.'
            );
            setSuccess('');
        } finally {
            setRegisterLoading(false);
        }
    };

    const isLoading = loading || registerLoading;

    const inputClass =
        'w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-slate-500';

    const inputWrapperClass =
        'flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.04] px-5 transition duration-300 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20';

    return (
        <main className="relative min-h-screen overflow-hidden bg-[#080B18] text-white">

            {/* Background decoration */}
            <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-indigo-600/20 blur-[120px]" />
            <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-violet-600/20 blur-[120px]" />

            <div className="relative mx-auto flex min-h-screen max-w-[1240px] items-center justify-center px-4 py-6 sm:px-8">

                <motion.div
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7 }}
                    className="grid w-full max-w-7xl overflow-hidden rounded-[30px] border border-white/10 bg-[#111629]/80 shadow-2xl shadow-black/40 backdrop-blur-xl lg:min-h-[760px] lg:grid-cols-2"
                >

                    {/* LEFT: LOGIN / REGISTER FORM */}
                    <section className="flex items-center justify-center px-6 py-10 sm:px-12 lg:px-14 xl:px-16">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, x: -12 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.35 }}
                            className="w-full max-w-[430px]"
                        >

                            {/* Logo */}
                            <div className="mb-10 flex justify-center items-center gap-3">
                                <div className="rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 p-2.5 shadow-lg shadow-indigo-500/20">
                                    <CheckCircle2 size={25} />
                                </div>

                                <span className="text-xl font-bold tracking-wide">
                                    KaryaPrabandhak
                                </span>
                            </div>

                            {/* Heading */}
                            <div className="mb-7">
                                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/10 px-4 py-2 text-xs font-medium text-indigo-300">
                                    <Sparkles size={14} />
                                    YOUR PRODUCTIVITY SPACE
                                </div>

                                <h1 className="text-4xl mb-2 font-bold tracking-tight sm:text-[42px]">
                                    {activeTab === 'login'
                                        ? 'Welcome back!'
                                        : 'Create account!'}
                                </h1>

                                <p className="mt-0 max-w-sm text-sm leading-7 text-slate-400">
                                    {activeTab === 'login'
                                        ? "Simplify your workflow and boost your productivity with KaryaPrabandhak. Let's get things done."
                                        : 'Join KaryaPrabandhak and start organizing your tasks more efficiently.'}
                                </p>
                            </div>

                            {/* Login / Register tabs */}
                            <div className="mb-7 grid grid-cols-2 rounded-full border border-white/10 bg-white/[0.04] p-1">
                                <button
                                    type="button"
                                    onClick={() => switchTab('login')}
                                    className={`flex items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold transition-all duration-300 ${activeTab === 'login'
                                            ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20'
                                            : 'text-slate-400 hover:text-white'
                                        }`}
                                >
                                    <User size={17} />
                                    Login
                                </button>

                                <button
                                    type="button"
                                    onClick={() => switchTab('register')}
                                    className={`flex items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold transition-all duration-300 ${activeTab === 'register'
                                            ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20'
                                            : 'text-slate-400 hover:text-white'
                                        }`}
                                >
                                    <UserPlus size={17} />
                                    Register
                                </button>
                            </div>

                            {/* LOGIN FORM */}
                            {activeTab === 'login' && (
                                <form onSubmit={handleLogin} className="space-y-5">

                                    {/* Email */}
                                    <div>
                                        <label
                                            htmlFor="login-email"
                                            className="mb-2 block w-full text-left text-sm font-medium text-slate-300"
                                        >
                                            Email address
                                        </label>

                                        <div className={inputWrapperClass}>
                                            <Mail size={18} className="shrink-0 text-slate-500" />

                                            <input
                                                id="login-email"
                                                type="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                placeholder="Enter your email"
                                                autoComplete="email"
                                                required
                                                className={inputClass}
                                            />
                                        </div>
                                    </div>

                                    {/* Password */}
                                    <div>
                                        <label
                                            htmlFor="login-password"
                                            className="mb-2 block w-full text-left text-sm font-medium text-slate-300"
                                        >
                                            Password
                                        </label>

                                        <div className={inputWrapperClass}>
                                            <LockKeyhole size={18} className="shrink-0 text-slate-500" />

                                            <input
                                                id="login-password"
                                                type={showPassword ? 'text' : 'password'}
                                                name="password"
                                                value={formData.password}
                                                onChange={handleChange}
                                                placeholder="Enter your password"
                                                autoComplete="current-password"
                                                required
                                                className={inputClass}
                                            />

                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="text-slate-500 transition hover:text-white"
                                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                            >
                                                {showPassword
                                                    ? <EyeOff size={18} />
                                                    : <Eye size={18} />
                                                }
                                            </button>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-3 text-sm">
                                        <label className="flex cursor-pointer items-center gap-2 text-slate-400">
                                            <input
                                                type="checkbox"
                                                className="h-4 w-4 accent-indigo-500"
                                            />
                                            Remember me
                                        </label>

                                        <button
                                            type="button"
                                            disabled
                                            className="text-indigo-300/60"
                                            title="Password recovery will be implemented later"
                                        >
                                            Forgot Password?
                                        </button>
                                    </div>

                                    {error && (
                                        <div
                                            role="alert"
                                            className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-center text-sm text-red-400"
                                        >
                                            {error}
                                        </div>
                                    )}

                                    {!error && success && (
                                        <div
                                            role="status"
                                            className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-center text-sm text-emerald-400"
                                        >
                                            {success}
                                        </div>
                                    )}

                                    <motion.button
                                        whileHover={{ scale: 1.015 }}
                                        whileTap={{ scale: 0.98 }}
                                        type="submit"
                                        disabled={isLoading}
                                        className="flex w-full items-center justify-center gap-3 rounded-full bg-gradient-to-r from-indigo-500 to-violet-600 py-4 font-semibold shadow-lg shadow-indigo-600/20 transition hover:shadow-indigo-500/40 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {loading ? (
                                            <>
                                                <LoaderCircle size={18} className="animate-spin" />
                                                Signing in...
                                            </>
                                        ) : (
                                            <>
                                                Login
                                                <ArrowRight size={18} />
                                            </>
                                        )}
                                    </motion.button>

                                    <p className="pt-1 text-center text-sm text-slate-400">
                                        Don't have an account?{' '}
                                        <button
                                            type="button"
                                            onClick={() => switchTab('register')}
                                            className="font-semibold text-indigo-300 transition hover:text-violet-300"
                                        >
                                            Create Account
                                        </button>
                                    </p>
                                </form>
                            )}

                            {/* REGISTER FORM */}
                            {activeTab === 'register' && (
                                <form onSubmit={handleRegister} className="space-y-4">

                                    {/* Name */}
                                    <div>
                                        <label
                                            htmlFor="register-name"
                                            className="mb-2 block w-full text-left text-sm font-medium text-slate-300"
                                        >
                                            Full name
                                        </label>

                                        <div className={inputWrapperClass}>
                                            <User size={18} className="shrink-0 text-slate-500" />

                                            <input
                                                id="register-name"
                                                type="text"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleChange}
                                                placeholder="Enter your full name"
                                                autoComplete="name"
                                                required
                                                className={inputClass}
                                            />
                                        </div>
                                    </div>

                                    {/* Email */}
                                    <div>
                                        <label
                                            htmlFor="register-email"
                                            className="mb-2 block w-full text-left text-sm font-medium text-slate-300"
                                        >
                                            Email address
                                        </label>

                                        <div className={inputWrapperClass}>
                                            <Mail size={18} className="shrink-0 text-slate-500" />

                                            <input
                                                id="register-email"
                                                type="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                placeholder="Enter your email"
                                                autoComplete="email"
                                                required
                                                className={inputClass}
                                            />
                                        </div>
                                    </div>

                                    {/* Password */}
                                    <div>
                                        <label
                                            htmlFor="register-password"
                                            className="mb-2 block w-full text-left text-sm font-medium text-slate-300"
                                        >
                                            Password
                                        </label>

                                        <div className={inputWrapperClass}>
                                            <LockKeyhole size={18} className="shrink-0 text-slate-500" />

                                            <input
                                                id="register-password"
                                                type={showPassword ? 'text' : 'password'}
                                                name="password"
                                                value={formData.password}
                                                onChange={handleChange}
                                                placeholder="Create a password"
                                                autoComplete="new-password"
                                                minLength={8}
                                                required
                                                className={inputClass}
                                            />

                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="text-slate-500 transition hover:text-white"
                                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                            >
                                                {showPassword
                                                    ? <EyeOff size={18} />
                                                    : <Eye size={18} />
                                                }
                                            </button>
                                        </div>
                                    </div>

                                    {/* Confirm password */}
                                    <div>
                                        <label
                                            htmlFor="confirm-password"
                                            className="mb-2 block w-full text-left text-sm font-medium text-slate-300"
                                        >
                                            Confirm password
                                        </label>

                                        <div className={inputWrapperClass}>
                                            <LockKeyhole size={18} className="shrink-0 text-slate-500" />

                                            <input
                                                id="confirm-password"
                                                type={showConfirmPassword ? 'text' : 'password'}
                                                name="confirmPassword"
                                                value={formData.confirmPassword}
                                                onChange={handleChange}
                                                placeholder="Confirm your password"
                                                autoComplete="new-password"
                                                required
                                                className={inputClass}
                                            />

                                            <button
                                                type="button"
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                className="text-slate-500 transition hover:text-white"
                                                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                                            >
                                                {showConfirmPassword
                                                    ? <EyeOff size={18} />
                                                    : <Eye size={18} />
                                                }
                                            </button>
                                        </div>
                                    </div>

                                    {error && (
                                        <div
                                            role="alert"
                                            className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
                                        >
                                            {error}
                                        </div>
                                    )}

                                    {success && (
                                        <div
                                            role="status"
                                            className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-400"
                                        >
                                            {success}
                                        </div>
                                    )}

                                    <motion.button
                                        whileHover={{ scale: 1.015 }}
                                        whileTap={{ scale: 0.98 }}
                                        type="submit"
                                        disabled={isLoading}
                                        className="flex w-full items-center justify-center gap-3 rounded-full bg-gradient-to-r from-indigo-500 to-violet-600 py-4 font-semibold shadow-lg shadow-indigo-600/20 transition hover:shadow-indigo-500/40 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {registerLoading ? (
                                            <>
                                                <LoaderCircle size={18} className="animate-spin" />
                                                Creating account...
                                            </>
                                        ) : (
                                            <>
                                                Create Account
                                                <ArrowRight size={18} />
                                            </>
                                        )}
                                    </motion.button>

                                    <p className="pt-1 text-center text-sm text-slate-400">
                                        Already have an account?{' '}
                                        <button
                                            type="button"
                                            onClick={() => switchTab('login')}
                                            className="font-semibold text-indigo-300 transition hover:text-violet-300"
                                        >
                                            Sign In
                                        </button>
                                    </p>
                                </form>
                            )}

                            <p className="mt-8 text-center text-xs text-slate-500">
                                © 2026 KaryaPrabandhak. All rights reserved.
                            </p>
                        </motion.div>
                        {/* Session Expired Notification */}
                        {activeTab === 'login' && sessionExpired && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-amber-500/20 bg-amber-500/10 p-4"
                                role="alert"
                            >
                                <div>
                                    <p className="text-sm font-semibold text-amber-300">
                                        Session Expired
                                    </p>
                                    <p className="mt-1 text-xs leading-5 text-amber-200/80">
                                        Your session has expired. Please log in again.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setSessionExpired(false)}
                                    className="text-amber-300 transition hover:text-white"
                                    aria-label="Dismiss notification"
                                >
                                    ✕
                                </button>
                            </motion.div>
                        )}
                    </section>

                    

                    {/* RIGHT: ORIGINAL PRODUCTIVITY VISUAL */}
                    <section className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-600/30 via-[#171d3c] to-violet-700/30 p-10 lg:flex lg:flex-col lg:items-center lg:justify-center">

                        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />
                        <div className="absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-violet-500/20 blur-3xl" />

                        <div className="relative z-10 w-full max-w-lg">

                            <div className="mb-12 text-center">
                                <span className="text-sm font-medium uppercase tracking-[0.25em] text-indigo-300">
                                    Plan · Organize · Achieve
                                </span>

                                <h2 className="mt-4 text-3xl font-bold leading-tight">
                                    Make your work easier
                                    <br />
                                    <span className="bg-gradient-to-r from-indigo-300 to-violet-300 bg-clip-text text-transparent">
                                        and more organized.
                                    </span>
                                </h2>
                            </div>

                            <div className="relative mx-auto flex h-[390px] w-full max-w-md items-center justify-center">

                                <motion.div
                                    animate={{ scale: [1, 1.04, 1] }}
                                    transition={{ duration: 5, repeat: Infinity }}
                                    className="absolute h-72 w-72 rounded-full border border-indigo-400/20 bg-gradient-to-br from-indigo-500/20 to-violet-500/10 shadow-[0_0_100px_rgba(99,102,241,0.15)]"
                                />

                                <motion.div
                                    initial={{ opacity: 0, y: 25 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.4, duration: 0.7 }}
                                    className="relative z-10 w-72 rounded-3xl border border-white/15 bg-[#171d35]/90 p-6 shadow-2xl backdrop-blur-xl"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="rounded-xl bg-indigo-500/20 p-3 text-indigo-300">
                                            <ListTodo size={24} />
                                        </div>

                                        <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
                                            On track
                                        </span>
                                    </div>

                                    <h3 className="mt-6 text-xl font-bold">
                                        Your workspace
                                    </h3>

                                    <p className="mt-1 text-sm text-slate-400">
                                        Keep your goals moving forward.
                                    </p>

                                    <div className="mt-7 space-y-4">
                                        {[
                                            { title: 'Plan your tasks', done: true },
                                            { title: 'Set your priorities', done: true },
                                            { title: 'Track your progress', done: false },
                                        ].map((task) => (
                                            <div key={task.title} className="flex items-center gap-3">
                                                <CircleCheck
                                                    size={19}
                                                    className={task.done ? 'text-indigo-400' : 'text-slate-600'}
                                                />

                                                <span className={`text-sm ${task.done ? 'text-slate-300' : 'text-slate-500'}`}>
                                                    {task.title}
                                                </span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-7">
                                        <div className="mb-2 flex justify-between text-xs">
                                            <span className="text-slate-400">Weekly progress</span>
                                            <span className="font-semibold text-indigo-300">75%</span>
                                        </div>

                                        <div className="h-2 overflow-hidden rounded-full bg-white/10">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: '75%' }}
                                                transition={{ delay: 0.8, duration: 1 }}
                                                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-400"
                                            />
                                        </div>
                                    </div>
                                </motion.div>

                                <motion.div
                                    animate={{ y: [0, -10, 0] }}
                                    transition={{ duration: 4, repeat: Infinity }}
                                    className="absolute -left-5 top-10 z-20 rounded-2xl border border-white/15 bg-[#202847] p-4 shadow-xl"
                                >
                                    <CalendarDays size={25} className="text-indigo-300" />
                                    <p className="mt-2 text-xs font-semibold">Stay organized</p>
                                </motion.div>

                                <motion.div
                                    animate={{ y: [0, 10, 0] }}
                                    transition={{ duration: 5, repeat: Infinity }}
                                    className="absolute -bottom-1 -right-4 z-20 rounded-2xl border border-white/15 bg-[#202847] p-4 shadow-xl"
                                >
                                    <TrendingUp size={23} className="text-emerald-400" />
                                    <p className="mt-2 text-xs font-semibold">Keep growing</p>
                                </motion.div>
                            </div>

                            <div className="mt-12 text-center">
                                <p className="text-lg font-medium text-slate-200">
                                    One workspace. Better productivity.
                                </p>

                                <p className="mt-2 text-sm text-slate-400">
                                    Everything you need to stay focused.
                                </p>
                            </div>
                        </div>
                    </section>
                </motion.div>
            </div>
        </main>
    );
};

export default Login;
