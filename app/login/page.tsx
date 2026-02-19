'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogIn, Mail, Lock, Eye, EyeOff, ShieldCheck, User } from 'lucide-react';
import { login } from '@/lib/auth';

export default function LoginPage() {
    const router = useRouter();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [activeTab, setActiveTab] = useState<'user' | 'admin'>('user');

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError('');
        setLoading(true);

        const formData = new FormData(e.currentTarget);
        const result = await login(formData);

        if (result.success) {
            if (result.user?.role === 'admin') {
                router.push('/admin');
            } else {
                router.push('/');
            }
            router.refresh();
        } else {
            setError(result.error || 'Login failed');
        }
        setLoading(false);
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900 relative overflow-hidden">
            {/* Animated background circles */}
            <div className="absolute top-[-10%] left-[-5%] w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-[-10%] right-[-5%] w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
            <div className="absolute top-[40%] right-[20%] w-48 h-48 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />

            <div className="relative w-full max-w-md mx-4">
                {/* Logo */}
                <div className="text-center mb-8">
                    <Link href="/" className="text-3xl font-extrabold text-white tracking-tight">
                        Civic<span className="text-blue-400">Fix</span>
                    </Link>
                    <p className="text-blue-200/70 mt-2">Sign in to your account</p>
                </div>

                {/* Tab Selector */}
                <div className="flex mb-6 bg-white/5 backdrop-blur-sm rounded-xl p-1 border border-white/10">
                    <button
                        onClick={() => setActiveTab('user')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 ${activeTab === 'user'
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                            : 'text-blue-200/70 hover:text-white'
                            }`}
                    >
                        <User className="w-4 h-4" /> User Login
                    </button>
                    <button
                        onClick={() => setActiveTab('admin')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 ${activeTab === 'admin'
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                            : 'text-blue-200/70 hover:text-white'
                            }`}
                    >
                        <ShieldCheck className="w-4 h-4" /> Admin Login
                    </button>
                </div>

                {/* Card */}
                <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/10 p-8">
                    {error && (
                        <div className="mb-4 p-3 bg-red-500/20 border border-red-400/30 rounded-lg text-red-200 text-sm text-center">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-blue-100 mb-1.5">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-3 w-5 h-5 text-blue-300/50" />
                                <input
                                    type="email"
                                    name="email"
                                    required
                                    placeholder={activeTab === 'admin' ? 'admin@civicfix.com' : 'you@example.com'}
                                    className="w-full pl-11 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-blue-300/30 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-blue-100 mb-1.5">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-3 w-5 h-5 text-blue-300/50" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    required
                                    placeholder="••••••••"
                                    className="w-full pl-11 pr-12 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-blue-300/30 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-3 text-blue-300/50 hover:text-white transition-colors"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-white transition-all duration-300 shadow-lg ${activeTab === 'admin'
                                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-indigo-500/25'
                                : 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 shadow-blue-500/25'
                                } ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {loading ? (
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                            ) : (
                                <LogIn className="w-5 h-5" />
                            )}
                            {loading ? 'Signing in...' : `Sign in as ${activeTab === 'admin' ? 'Admin' : 'User'}`}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-blue-200/50 text-sm">
                            Don&apos;t have an account?{' '}
                            <Link href="/signup" className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">
                                Sign up
                            </Link>
                        </p>
                    </div>

                    {activeTab === 'admin' && (
                        <div className="mt-4 p-3 bg-indigo-500/10 border border-indigo-400/20 rounded-lg text-center">
                            <p className="text-indigo-200/70 text-xs">
                                Default admin: <span className="font-mono text-indigo-300">admin@civicfix.com</span> / <span className="font-mono text-indigo-300">admin123</span>
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
