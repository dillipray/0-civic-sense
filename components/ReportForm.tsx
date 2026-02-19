'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Camera, MapPin, Upload, CheckCircle2, ImagePlus, X } from 'lucide-react';
import { submitReport } from '@/app/actions';
import { getCurrentUser } from '@/lib/auth';

export default function ReportForm() {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [user, setUser] = useState<{ name: string; email: string } | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const formRef = useRef<HTMLFormElement>(null);

    useEffect(() => {
        getCurrentUser().then((u) => {
            if (u) setUser({ name: u.name, email: u.email });
        });
    }, []);

    function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => setImagePreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    }

    function clearImage() {
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    }

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setIsSubmitting(true);

        const formData = new FormData(e.currentTarget);
        // Attach user info
        if (user) {
            formData.set('reporterName', user.name);
            formData.set('reporterEmail', user.email);
        }

        const result = await submitReport(formData);
        setIsSubmitting(false);

        if (result.success) {
            setIsSuccess(true);
            setImagePreview(null);
            formRef.current?.reset();
            router.refresh(); // Refresh so Recent Posts & Admin see the new report
        } else {
            alert('Failed to submit report. Please try again.');
        }
    }

    if (isSuccess) {
        return (
            <div className="bg-green-50 border border-green-200 rounded-2xl p-8 text-center">
                <div className="flex justify-center mb-4">
                    <CheckCircle2 className="w-16 h-16 text-green-500" />
                </div>
                <h3 className="text-2xl font-bold text-green-800 mb-2">Report Submitted!</h3>
                <p className="text-green-600 mb-6">Thank you for helping improve our community. Your report with photo evidence has been recorded.</p>
                <button
                    onClick={() => setIsSuccess(false)}
                    className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
                >
                    Submit Another Report
                </button>
            </div>
        );
    }

    return (
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-xl border border-gray-100">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Report an Issue</h2>
                <p className="text-gray-500">Help us fix problems in your area. Upload a photo for faster resolution.</p>
            </div>

            {!user && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-700 text-sm">
                    💡 <a href="/login" className="font-semibold underline">Log in</a> to attach your name to the report automatically.
                </div>
            )}

            <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
                {/* Title */}
                <div>
                    <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">Issue Title</label>
                    <input
                        type="text" id="title" name="title" required
                        placeholder="e.g., Deep Pothole on Main St"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none text-gray-900"
                    />
                </div>

                {/* Category */}
                <div>
                    <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select id="category" name="category"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none bg-white text-gray-900">
                        <option value="Roads & Potholes">Roads & Potholes</option>
                        <option value="Sanitation & Garbage">Sanitation & Garbage</option>
                        <option value="Street Lighting">Street Lighting</option>
                        <option value="Water Supply">Water Supply</option>
                        <option value="Public Safety">Public Safety</option>
                        <option value="Other">Other</option>
                    </select>
                </div>

                {/* Description */}
                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                        id="description" name="description" rows={4} required
                        placeholder="Describe the issue in detail..."
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none resize-none text-gray-900"
                    />
                </div>

                {/* Location */}
                <div>
                    <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                    <div className="relative">
                        <MapPin className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" />
                        <input
                            type="text" id="location" name="location" required
                            placeholder="Enter address or landmark"
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none text-gray-900"
                        />
                    </div>
                </div>

                {/* Image Upload with Preview */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Upload Photo</label>
                    {imagePreview ? (
                        <div className="relative group rounded-lg overflow-hidden border-2 border-blue-300">
                            <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover" />
                            <button
                                type="button"
                                onClick={clearImage}
                                className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 shadow-lg transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent p-3">
                                <p className="text-white text-xs font-medium">📷 Photo attached</p>
                            </div>
                        </div>
                    ) : (
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:bg-blue-50 hover:border-blue-400 transition-all cursor-pointer group"
                        >
                            <div className="space-y-1 text-center">
                                <ImagePlus className="mx-auto h-12 w-12 text-gray-400 group-hover:text-blue-500 transition-colors" />
                                <div className="flex text-sm text-gray-600">
                                    <span className="font-medium text-blue-600 hover:text-blue-500">Click to upload</span>
                                    <p className="pl-1">or drag and drop</p>
                                </div>
                                <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
                            </div>
                        </div>
                    )}
                    <input
                        ref={fileInputRef}
                        type="file"
                        name="image"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                    />
                </div>

                {/* Submit */}
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`w-full flex items-center justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-white font-medium bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                >
                    {isSubmitting ? (
                        <>
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
                            Submitting...
                        </>
                    ) : (
                        <>
                            <Upload className="w-5 h-5 mr-2" />
                            Submit Report
                        </>
                    )}
                </button>
            </form>
        </div>
    );
}
