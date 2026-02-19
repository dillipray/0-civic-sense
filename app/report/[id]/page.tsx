'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, MapPin, Clock, Tag, User, Star, Send, MessageCircle, ImageIcon } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { getReportById, getReviewsForReport, submitReview, getChatMessages, sendChatMessage, Review, ChatMessage } from '@/app/actions';
import { getCurrentUser } from '@/lib/auth';

export default function ReportDetailPage() {
    const params = useParams();
    const router = useRouter();
    const reportId = Number(params.id);

    const [report, setReport] = useState<any>(null);
    const [reviews, setReviews] = useState<Review[]>([]);
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
    const [user, setUser] = useState<{ id: number; name: string; email: string; role: string } | null>(null);
    const [loading, setLoading] = useState(true);

    // Review form
    const [rating, setRating] = useState(5);
    const [hoverRating, setHoverRating] = useState(0);
    const [comment, setComment] = useState('');
    const [submittingReview, setSubmittingReview] = useState(false);

    // Chat
    const [chatInput, setChatInput] = useState('');
    const [sendingChat, setSendingChat] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        Promise.all([
            getReportById(reportId),
            getReviewsForReport(reportId),
            getChatMessages(reportId),
            getCurrentUser(),
        ]).then(([rep, revs, msgs, usr]) => {
            setReport(rep);
            setReviews(revs);
            setChatMessages(msgs);
            setUser(usr);
            setLoading(false);
        });
    }, [reportId]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatMessages]);

    async function handleReviewSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!user) { router.push('/login'); return; }
        setSubmittingReview(true);
        const result = await submitReview(reportId, user.name, rating, comment);
        if (result.success) {
            setReviews([result.review!, ...reviews]);
            setComment('');
            setRating(5);
        }
        setSubmittingReview(false);
    }

    async function handleSendChat(e: React.FormEvent) {
        e.preventDefault();
        if (!user || !chatInput.trim()) return;
        setSendingChat(true);
        const result = await sendChatMessage(reportId, user.role as 'admin' | 'user', user.name, chatInput);
        if (result.success) {
            setChatMessages([...chatMessages, result.chatMsg!]);
            setChatInput('');
        }
        setSendingChat(false);
    }

    // Polling for new chat messages every 3 seconds
    useEffect(() => {
        if (!user || !report) return;
        const isReporter = report.reporterEmail === user.email;
        const isAdmin = user.role === 'admin';
        if (!isReporter && !isAdmin) return;

        const interval = setInterval(async () => {
            const msgs = await getChatMessages(reportId);
            setChatMessages(msgs);
        }, 3000);
        return () => clearInterval(interval);
    }, [user, report, reportId]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
                </div>
            </div>
        );
    }

    if (!report) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="max-w-2xl mx-auto py-20 text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Report Not Found</h2>
                    <Link href="/" className="text-blue-600 hover:underline">← Back to Home</Link>
                </div>
            </div>
        );
    }

    const statusColor = report.status === 'Resolved' ? 'bg-green-100 text-green-700' : report.status === 'In Progress' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700';
    const avgRating = reviews.length > 0 ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : null;
    const canChat = user && (user.role === 'admin' || report.reporterEmail === user.email);

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <main className="max-w-4xl mx-auto py-8 px-4">
                {/* Back */}
                <Link href="/#recent" className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm font-medium mb-6">
                    <ArrowLeft className="w-4 h-4" /> Back to Reports
                </Link>

                {/* Report Card */}
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden mb-8">
                    {report.imagePath && (
                        <div className="h-64 md:h-80 overflow-hidden">
                            <img src={report.imagePath} alt={report.title} className="w-full h-full object-cover" />
                        </div>
                    )}
                    <div className="p-6 md:p-8">
                        <div className="flex items-start justify-between mb-4">
                            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{report.title}</h1>
                            <span className={`px-3 py-1 text-sm font-bold rounded-full ${statusColor}`}>{report.status}</span>
                        </div>
                        <p className="text-gray-600 mb-4 leading-relaxed">{report.description}</p>
                        <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                            <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {report.location}</span>
                            <span className="flex items-center gap-1"><Tag className="w-4 h-4" /> {report.category}</span>
                            <span className="flex items-center gap-1"><User className="w-4 h-4" /> {report.reporterName}</span>
                            <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {report.date}</span>
                        </div>
                        {avgRating && (
                            <div className="mt-4 flex items-center gap-2">
                                <div className="flex">{[1, 2, 3, 4, 5].map(i => <Star key={i} className={`w-5 h-5 ${i <= Math.round(Number(avgRating)) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />)}</div>
                                <span className="text-sm font-semibold text-gray-700">{avgRating} / 5</span>
                                <span className="text-sm text-gray-400">({reviews.length} review{reviews.length !== 1 ? 's' : ''})</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    {/* ─── Reviews Section ─── */}
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <Star className="w-5 h-5 text-yellow-500" /> Public Reviews
                        </h2>

                        {/* Review Form – only for resolved reports */}
                        {report.status === 'Resolved' && user && (
                            <form onSubmit={handleReviewSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
                                <p className="text-sm font-medium text-gray-700 mb-3">Rate the resolution:</p>
                                <div className="flex gap-1 mb-3">
                                    {[1, 2, 3, 4, 5].map(i => (
                                        <button
                                            key={i}
                                            type="button"
                                            onClick={() => setRating(i)}
                                            onMouseEnter={() => setHoverRating(i)}
                                            onMouseLeave={() => setHoverRating(0)}
                                            className="transition-transform hover:scale-125"
                                        >
                                            <Star className={`w-7 h-7 ${i <= (hoverRating || rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                                        </button>
                                    ))}
                                </div>
                                <textarea
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    placeholder="Write your review..."
                                    rows={3}
                                    required
                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-gray-900 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none mb-3"
                                />
                                <button
                                    type="submit"
                                    disabled={submittingReview}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-50"
                                >
                                    {submittingReview ? 'Posting...' : 'Post Review'}
                                </button>
                            </form>
                        )}

                        {report.status === 'Resolved' && !user && (
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-sm text-blue-700">
                                <Link href="/login" className="font-semibold underline">Log in</Link> to leave a review on this resolved issue.
                            </div>
                        )}

                        {report.status !== 'Resolved' && (
                            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6 text-sm text-gray-500">
                                Reviews will be available once this issue is resolved.
                            </div>
                        )}

                        {/* Review List */}
                        {reviews.length === 0 ? (
                            <p className="text-gray-400 text-sm">No reviews yet.</p>
                        ) : (
                            <div className="space-y-4">
                                {reviews.map(rev => (
                                    <div key={rev.id} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                                                    {rev.userName.charAt(0).toUpperCase()}
                                                </div>
                                                <span className="text-sm font-semibold text-gray-800">{rev.userName}</span>
                                            </div>
                                            <div className="flex gap-0.5">
                                                {[1, 2, 3, 4, 5].map(i => (
                                                    <Star key={i} className={`w-4 h-4 ${i <= rev.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                                                ))}
                                            </div>
                                        </div>
                                        <p className="text-sm text-gray-600">{rev.comment}</p>
                                        <p className="text-xs text-gray-400 mt-2">{rev.date}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ─── Chat Section ─── */}
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <MessageCircle className="w-5 h-5 text-blue-500" /> Chat with {user?.role === 'admin' ? 'Reporter' : 'Admin'}
                        </h2>

                        {canChat ? (
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col" style={{ height: '420px' }}>
                                {/* Messages */}
                                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
                                    {chatMessages.length === 0 && (
                                        <div className="text-center py-10">
                                            <MessageCircle className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                                            <p className="text-sm text-gray-400">No messages yet. Start the conversation!</p>
                                        </div>
                                    )}
                                    {chatMessages.map(msg => {
                                        const isMe = user && ((user.role === 'admin' && msg.senderRole === 'admin') || (user.role !== 'admin' && msg.senderRole === 'user'));
                                        return (
                                            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${isMe
                                                    ? 'bg-blue-600 text-white rounded-br-md'
                                                    : 'bg-white border border-gray-200 text-gray-800 rounded-bl-md shadow-sm'
                                                    }`}>
                                                    <p className={`text-xs font-semibold mb-1 ${isMe ? 'text-blue-100' : 'text-gray-500'}`}>
                                                        {msg.senderName} ({msg.senderRole})
                                                    </p>
                                                    <p>{msg.message}</p>
                                                    <p className={`text-xs mt-1 ${isMe ? 'text-blue-200' : 'text-gray-400'}`}>
                                                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                    <div ref={chatEndRef} />
                                </div>

                                {/* Input */}
                                <form onSubmit={handleSendChat} className="p-3 border-t border-gray-100 flex gap-2">
                                    <input
                                        value={chatInput}
                                        onChange={(e) => setChatInput(e.target.value)}
                                        placeholder="Type a message..."
                                        className="flex-1 px-4 py-2 border border-gray-200 rounded-full text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500"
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
                        ) : (
                            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
                                <MessageCircle className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                                <p className="text-sm text-gray-500">
                                    {user ? 'Chat is only available for the reporter and admin.' : <><Link href="/login" className="text-blue-600 font-semibold underline">Log in</Link> to chat with the admin about this report.</>}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
