'use client';

import Navbar from '@/components/Navbar';
import { useState, useEffect, useRef } from 'react';
import { CheckCircle, Clock, MapPin, User, MessageCircle, Send, ChevronRight, X } from 'lucide-react';
import { getReports, updateReportStatus, getChatMessages, sendChatMessage, getChatsOverview, ChatMessage } from '@/app/actions';
import { getCurrentUser } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Report {
    id: number;
    title: string;
    description: string;
    category: string;
    location: string;
    imagePath: string;
    reporterName: string;
    reporterEmail: string;
    status: string;
    date: string;
}

export default function AdminDashboard() {
    const router = useRouter();
    const [reports, setReports] = useState<Report[]>([]);
    const [user, setUser] = useState<{ id: number; name: string; email: string; role: string } | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);

    // Chat state
    const [chatReportId, setChatReportId] = useState<number | null>(null);
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
    const [chatInput, setChatInput] = useState('');
    const [sendingChat, setSendingChat] = useState(false);
    const [chatOverview, setChatOverview] = useState<{ reportId: number; lastMessage: string }[]>([]);
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        getCurrentUser().then((u) => {
            if (!u || u.role !== 'admin') {
                router.push('/login');
                return;
            }
            setUser(u);
            Promise.all([getReports(), getChatsOverview()]).then(([data, overview]) => {
                setReports(data);
                setChatOverview(overview);
                setLoading(false);
            });
        });
    }, [router]);

    // Poll chat messages when a chat is open
    useEffect(() => {
        if (!chatReportId) return;
        const interval = setInterval(async () => {
            const msgs = await getChatMessages(chatReportId);
            setChatMessages(msgs);
        }, 3000);
        return () => clearInterval(interval);
    }, [chatReportId]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatMessages]);

    async function openChat(reportId: number) {
        setChatReportId(reportId);
        const msgs = await getChatMessages(reportId);
        setChatMessages(msgs);
    }

    async function handleSendChat(e: React.FormEvent) {
        e.preventDefault();
        if (!user || !chatInput.trim() || !chatReportId) return;
        setSendingChat(true);
        const result = await sendChatMessage(chatReportId, 'admin', user.name, chatInput);
        if (result.success) {
            setChatMessages([...chatMessages, result.chatMsg!]);
            setChatInput('');
        }
        setSendingChat(false);
    }

    async function handleStatusUpdate(id: number, newStatus: string) {
        const result = await updateReportStatus(id, newStatus);
        if (result.success) {
            setReports(reports.map(r => r.id === id ? { ...r, status: newStatus } : r));
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
            </div>
        );
    }

    const pendingCount = reports.filter(r => r.status === 'Pending').length;
    const inProgressCount = reports.filter(r => r.status === 'In Progress').length;
    const resolvedCount = reports.filter(r => r.status === 'Resolved').length;
    const chatReport = chatReportId ? reports.find(r => r.id === chatReportId) : null;

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <div className="px-4 py-6 sm:px-0">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                            <p className="text-gray-500 mt-1">Manage reports & communicate with reporters</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <span className="px-3 py-1.5 bg-white border rounded-lg text-sm font-medium shadow-sm">📋 Total: {reports.length}</span>
                            <span className="px-3 py-1.5 bg-yellow-50 border border-yellow-200 text-yellow-700 rounded-lg text-sm font-medium">⏳ Pending: {pendingCount}</span>
                            <span className="px-3 py-1.5 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg text-sm font-medium">🔄 In Progress: {inProgressCount}</span>
                            <span className="px-3 py-1.5 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm font-medium">✅ Resolved: {resolvedCount}</span>
                        </div>
                    </div>

                    {/* Reports Grid */}
                    {reports.length === 0 ? (
                        <div className="text-center py-16 bg-white rounded-xl shadow-sm border">
                            <p className="text-gray-400 text-lg">No reports submitted yet.</p>
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            {reports.map((report) => {
                                const hasChat = chatOverview.some(c => c.reportId === report.id);
                                return (
                                    <div key={report.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                                        <div className="flex flex-col md:flex-row">
                                            {/* Image */}
                                            {report.imagePath && (
                                                <div
                                                    className="md:w-48 h-40 md:h-auto cursor-pointer flex-shrink-0"
                                                    onClick={() => setSelectedImage(report.imagePath)}
                                                >
                                                    <img src={report.imagePath} alt={report.title} className="w-full h-full object-cover" />
                                                </div>
                                            )}

                                            {/* Content */}
                                            <div className="flex-1 p-5">
                                                <div className="flex items-start justify-between mb-2">
                                                    <Link href={`/report/${report.id}`} className="text-lg font-bold text-gray-900 hover:text-blue-600 transition-colors">
                                                        {report.title}
                                                    </Link>
                                                    <span className={`ml-3 px-2.5 py-1 text-xs font-bold rounded-full flex-shrink-0 ${report.status === 'Resolved'
                                                        ? 'bg-green-100 text-green-700'
                                                        : report.status === 'In Progress'
                                                            ? 'bg-blue-100 text-blue-700'
                                                            : 'bg-yellow-100 text-yellow-700'
                                                        }`}>{report.status}</span>
                                                </div>

                                                <p className="text-sm text-gray-500 mb-3 line-clamp-2">{report.description}</p>

                                                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400 mb-3">
                                                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {report.location}</span>
                                                    <span className="flex items-center gap-1">🏷️ {report.category}</span>
                                                    <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> {report.reporterName || 'Anonymous'}</span>
                                                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {report.date}</span>
                                                </div>

                                                {/* Actions */}
                                                <div className="flex flex-wrap gap-2">
                                                    {report.status === 'Pending' && (
                                                        <button onClick={() => handleStatusUpdate(report.id, 'In Progress')}
                                                            className="px-3 py-1.5 text-xs font-semibold bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors">
                                                            Start Work
                                                        </button>
                                                    )}
                                                    {report.status !== 'Resolved' && (
                                                        <button onClick={() => handleStatusUpdate(report.id, 'Resolved')}
                                                            className="px-3 py-1.5 text-xs font-semibold bg-green-50 text-green-600 hover:bg-green-100 rounded-lg transition-colors">
                                                            Mark Resolved
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => openChat(report.id)}
                                                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1 ${hasChat
                                                            ? 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                                                            : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                                                            }`}
                                                    >
                                                        <MessageCircle className="w-3.5 h-3.5" />
                                                        {hasChat ? 'Continue Chat' : 'Chat with Reporter'}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </main>

            {/* Image Lightbox */}
            {selectedImage && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedImage(null)}>
                    <div className="relative max-w-4xl max-h-[90vh]">
                        <img src={selectedImage} alt="Report evidence" className="max-w-full max-h-[90vh] rounded-xl shadow-2xl" />
                        <button onClick={() => setSelectedImage(null)} className="absolute top-3 right-3 bg-white/20 hover:bg-white/40 text-white rounded-full p-2 transition-colors">✕</button>
                    </div>
                </div>
            )}

            {/* Chat Slide-over Panel */}
            {chatReportId && chatReport && (
                <div className="fixed inset-0 z-50 flex justify-end">
                    <div className="absolute inset-0 bg-black/30" onClick={() => setChatReportId(null)} />
                    <div className="relative w-full max-w-md bg-white shadow-2xl flex flex-col h-full animate-in slide-in-from-right">
                        {/* Chat Header */}
                        <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                            <div>
                                <h3 className="font-bold text-sm">Chat with Reporter</h3>
                                <p className="text-blue-100 text-xs truncate max-w-[250px]">{chatReport.title} — {chatReport.reporterName}</p>
                            </div>
                            <button onClick={() => setChatReportId(null)} className="p-1.5 hover:bg-white/20 rounded-lg transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
                            {chatMessages.length === 0 && (
                                <div className="text-center py-16">
                                    <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                    <p className="text-sm text-gray-400">No messages yet.</p>
                                    <p className="text-xs text-gray-400">Send the first message to the reporter.</p>
                                </div>
                            )}
                            {chatMessages.map(msg => {
                                const isAdmin = msg.senderRole === 'admin';
                                return (
                                    <div key={msg.id} className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${isAdmin
                                            ? 'bg-blue-600 text-white rounded-br-md'
                                            : 'bg-white border border-gray-200 text-gray-800 rounded-bl-md shadow-sm'
                                            }`}>
                                            <p className={`text-xs font-semibold mb-1 ${isAdmin ? 'text-blue-100' : 'text-gray-500'}`}>
                                                {msg.senderName}
                                            </p>
                                            <p>{msg.message}</p>
                                            <p className={`text-xs mt-1 ${isAdmin ? 'text-blue-200' : 'text-gray-400'}`}>
                                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={chatEndRef} />
                        </div>

                        {/* Input */}
                        <form onSubmit={handleSendChat} className="p-4 border-t border-gray-200 flex gap-2">
                            <input
                                value={chatInput}
                                onChange={(e) => setChatInput(e.target.value)}
                                placeholder="Type a message..."
                                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-full text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <button
                                type="submit"
                                disabled={sendingChat || !chatInput.trim()}
                                className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition-colors disabled:opacity-50"
                            >
                                <Send className="w-4 h-4" />
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
