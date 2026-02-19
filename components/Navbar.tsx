'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogIn, LogOut, Menu, X, ShieldCheck, User } from 'lucide-react';
import { getCurrentUser, logout } from '@/lib/auth';

export default function Navbar() {
    const router = useRouter();
    const [user, setUser] = useState<{ id: number; name: string; email: string; role: string } | null>(null);
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        getCurrentUser().then(setUser);
    }, []);

    async function handleLogout() {
        await logout();
        setUser(null);
        router.push('/');
        router.refresh();
    }

    return (
        <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16 items-center">
                    {/* Logo */}
                    <div className="flex-shrink-0 flex items-center">
                        <Link href="/" className="text-2xl font-extrabold text-blue-600 tracking-tight">
                            Civic<span className="text-indigo-600">Fix</span>
                        </Link>
                    </div>

                    {/* Desktop Nav */}
                    <div className="hidden sm:flex sm:items-center sm:space-x-6">
                        <Link href="/" className="text-gray-600 hover:text-blue-600 text-sm font-medium transition-colors">
                            Home
                        </Link>
                        <Link href="/#report" className="text-gray-600 hover:text-blue-600 text-sm font-medium transition-colors">
                            Report Issue
                        </Link>
                        <Link href="/#recent" className="text-gray-600 hover:text-blue-600 text-sm font-medium transition-colors">
                            Recent Posts
                        </Link>
                        {user?.role === 'admin' && (
                            <Link href="/admin" className="text-gray-600 hover:text-indigo-600 text-sm font-medium transition-colors flex items-center gap-1">
                                <ShieldCheck className="w-4 h-4" /> Admin
                            </Link>
                        )}

                        {/* Auth buttons */}
                        {user ? (
                            <div className="flex items-center gap-3 ml-4 pl-4 border-l border-gray-200">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                                        {user.name.charAt(0).toUpperCase()}
                                    </div>
                                    <span className="text-sm font-medium text-gray-700">{user.name}</span>
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center gap-1 text-sm text-red-500 hover:text-red-700 font-medium transition-colors"
                                >
                                    <LogOut className="w-4 h-4" /> Logout
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 ml-4 pl-4 border-l border-gray-200">
                                <Link
                                    href="/login"
                                    className="flex items-center gap-1 px-4 py-2 text-sm font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                                >
                                    <LogIn className="w-4 h-4" /> Login
                                </Link>
                                <Link
                                    href="/signup"
                                    className="flex items-center gap-1 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm"
                                >
                                    Sign Up
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile hamburger */}
                    <div className="sm:hidden">
                        <button onClick={() => setMobileOpen(!mobileOpen)} className="text-gray-600 hover:text-blue-600">
                            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>

                {/* Mobile menu */}
                {mobileOpen && (
                    <div className="sm:hidden pb-4 space-y-2 border-t border-gray-100 pt-3">
                        <Link href="/" className="block py-2 text-gray-600 hover:text-blue-600 font-medium" onClick={() => setMobileOpen(false)}>Home</Link>
                        <Link href="/#report" className="block py-2 text-gray-600 hover:text-blue-600 font-medium" onClick={() => setMobileOpen(false)}>Report Issue</Link>
                        <Link href="/#recent" className="block py-2 text-gray-600 hover:text-blue-600 font-medium" onClick={() => setMobileOpen(false)}>Recent Posts</Link>
                        {user?.role === 'admin' && (
                            <Link href="/admin" className="block py-2 text-gray-600 hover:text-indigo-600 font-medium" onClick={() => setMobileOpen(false)}>Admin Panel</Link>
                        )}
                        {user ? (
                            <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                                <span className="text-sm text-gray-700 font-medium">{user.name}</span>
                                <button onClick={handleLogout} className="text-sm text-red-500 font-medium">Logout</button>
                            </div>
                        ) : (
                            <div className="pt-2 border-t border-gray-100 flex gap-2">
                                <Link href="/login" className="flex-1 text-center py-2 bg-blue-50 text-blue-600 rounded-lg font-semibold text-sm" onClick={() => setMobileOpen(false)}>Login</Link>
                                <Link href="/signup" className="flex-1 text-center py-2 bg-blue-600 text-white rounded-lg font-semibold text-sm" onClick={() => setMobileOpen(false)}>Sign Up</Link>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </nav>
    );
}
