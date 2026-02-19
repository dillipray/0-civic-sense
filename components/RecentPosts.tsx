'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Clock, MapPin, Tag, User, ImageIcon, Star, MessageCircle } from 'lucide-react';
import { getReports, getReviewCounts } from '@/app/actions';

interface Report {
    id: number;
    title: string;
    description: string;
    category: string;
    location: string;
    imagePath: string;
    reporterName: string;
    status: string;
    date: string;
}

export default function RecentPosts() {
    const [reports, setReports] = useState<Report[]>([]);
    const [reviewCounts, setReviewCounts] = useState<Record<number, { count: number; avgRating: number }>>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([getReports(), getReviewCounts()]).then(([data, counts]) => {
            setReports(data);
            setReviewCounts(counts);
            setLoading(false);
        });
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
            </div>
        );
    }

    if (reports.length === 0) {
        return (
            <div className="text-center py-12">
                <ImageIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-500">No reports yet</h3>
                <p className="text-gray-400">Be the first to report an issue in your community!</p>
            </div>
        );
    }

    const statusColor = (status: string) => {
        switch (status) {
            case 'Resolved': return 'bg-green-100 text-green-700 border-green-200';
            case 'In Progress': return 'bg-blue-100 text-blue-700 border-blue-200';
            default: return 'bg-yellow-100 text-yellow-700 border-yellow-200';
        }
    };

    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reports.map((report) => {
                const rc = reviewCounts[report.id];
                return (
                    <Link
                        key={report.id}
                        href={`/report/${report.id}`}
                        className="group bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 block"
                    >
                        {/* Image */}
                        {report.imagePath ? (
                            <div className="relative h-48 overflow-hidden">
                                <img
                                    src={report.imagePath}
                                    alt={report.title}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute top-3 right-3">
                                    <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${statusColor(report.status)}`}>
                                        {report.status}
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <div className="relative h-32 bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
                                <ImageIcon className="w-10 h-10 text-blue-300" />
                                <div className="absolute top-3 right-3">
                                    <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${statusColor(report.status)}`}>
                                        {report.status}
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* Content */}
                        <div className="p-5">
                            <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-1">{report.title}</h3>
                            <p className="text-sm text-gray-500 mb-3 line-clamp-2">{report.description}</p>

                            {/* Review stars */}
                            {rc && (
                                <div className="flex items-center gap-1.5 mb-3">
                                    <div className="flex">
                                        {[1, 2, 3, 4, 5].map(i => (
                                            <Star key={i} className={`w-3.5 h-3.5 ${i <= Math.round(rc.avgRating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                                        ))}
                                    </div>
                                    <span className="text-xs text-gray-500">{rc.avgRating} ({rc.count})</span>
                                </div>
                            )}

                            <div className="space-y-1.5">
                                <div className="flex items-center text-xs text-gray-400">
                                    <Tag className="w-3.5 h-3.5 mr-1.5" />
                                    {report.category}
                                </div>
                                <div className="flex items-center text-xs text-gray-400">
                                    <MapPin className="w-3.5 h-3.5 mr-1.5" />
                                    {report.location}
                                </div>
                                <div className="flex items-center justify-between text-xs text-gray-400">
                                    <div className="flex items-center">
                                        <User className="w-3.5 h-3.5 mr-1.5" />
                                        {report.reporterName || 'Anonymous'}
                                    </div>
                                    <div className="flex items-center">
                                        <Clock className="w-3.5 h-3.5 mr-1.5" />
                                        {report.date}
                                    </div>
                                </div>
                            </div>

                            {/* View details CTA */}
                            <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                                <span className="text-xs text-blue-600 font-semibold group-hover:underline">View Details →</span>
                                {report.status === 'Resolved' && (
                                    <span className="flex items-center gap-1 text-xs text-green-600">
                                        <MessageCircle className="w-3.5 h-3.5" /> Leave a review
                                    </span>
                                )}
                            </div>
                        </div>
                    </Link>
                );
            })}
        </div>
    );
}
