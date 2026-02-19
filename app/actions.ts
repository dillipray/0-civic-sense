'use server';

import { promises as fs } from 'fs';
import path from 'path';

const DATA_FILE_PATH = path.join(process.cwd(), 'data.json');
const REVIEWS_FILE = path.join(process.cwd(), 'reviews.json');
const CHATS_FILE = path.join(process.cwd(), 'chats.json');
const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads');

// Ensure uploads directory exists
async function ensureUploadsDir() {
    try {
        await fs.access(UPLOADS_DIR);
    } catch {
        await fs.mkdir(UPLOADS_DIR, { recursive: true });
    }
}

// ─── GEOCODING ────────────────────────────────────────

async function geocodeAddress(address: string): Promise<{ lat: number; lng: number } | null> {
    try {
        const encoded = encodeURIComponent(address);
        const res = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encoded}&limit=1`,
            { headers: { 'User-Agent': 'CivicFix/1.0' } }
        );
        const data = await res.json();
        if (data && data.length > 0) {
            return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
        }
        return null;
    } catch {
        return null;
    }
}

// ─── REPORTS ──────────────────────────────────────────

export async function submitReport(formData: FormData) {
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const category = formData.get('category') as string;
    const location = formData.get('location') as string;
    const imageFile = formData.get('image') as File | null;
    const reporterName = formData.get('reporterName') as string || 'Anonymous';
    const reporterEmail = formData.get('reporterEmail') as string || '';

    if (!title || !description || !category || !location) {
        return { success: false, error: 'Missing required fields' };
    }

    let imagePath = '';

    if (imageFile && imageFile.size > 0) {
        await ensureUploadsDir();
        const ext = imageFile.name.split('.').pop() || 'jpg';
        const fileName = `report_${Date.now()}.${ext}`;
        const filePath = path.join(UPLOADS_DIR, fileName);
        const arrayBuffer = await imageFile.arrayBuffer();
        await fs.writeFile(filePath, Buffer.from(arrayBuffer));
        imagePath = `/uploads/${fileName}`;
    }

    // Geocode the address to get lat/lng
    const coords = await geocodeAddress(location);

    const newReport = {
        id: Date.now(),
        title,
        description,
        category,
        location,
        lat: coords?.lat || null,
        lng: coords?.lng || null,
        imagePath,
        reporterName,
        reporterEmail,
        status: 'Pending',
        date: new Date().toISOString().split('T')[0],
    };

    try {
        let reports = [];
        try {
            const fileData = await fs.readFile(DATA_FILE_PATH, 'utf-8');
            reports = JSON.parse(fileData);
        } catch {
            // File doesn't exist, start fresh
        }
        reports.push(newReport);
        await fs.writeFile(DATA_FILE_PATH, JSON.stringify(reports, null, 2));
        return { success: true, report: newReport };
    } catch (error) {
        console.error('Failed to save report:', error);
        return { success: false, error: 'Failed to save report' };
    }
}

export async function getReportsForMap() {
    try {
        const fileData = await fs.readFile(DATA_FILE_PATH, 'utf-8');
        const reports = JSON.parse(fileData);
        // Attempt to geocode any reports missing coords
        let updated = false;
        for (const report of reports) {
            if (!report.lat && report.location) {
                const coords = await geocodeAddress(report.location);
                if (coords) {
                    report.lat = coords.lat;
                    report.lng = coords.lng;
                    updated = true;
                }
            }
        }
        if (updated) {
            await fs.writeFile(DATA_FILE_PATH, JSON.stringify(reports, null, 2));
        }
        return reports
            .filter((r: { lat: number | null }) => r.lat !== null && r.lat !== undefined)
            .map((r: { id: number; title: string; category: string; status: string; lat: number; lng: number; location: string }) => ({
                id: r.id,
                title: r.title,
                category: r.category,
                status: r.status,
                lat: r.lat,
                lng: r.lng,
                location: r.location,
            }));
    } catch {
        return [];
    }
}

export async function getReports() {
    try {
        const fileData = await fs.readFile(DATA_FILE_PATH, 'utf-8');
        const reports = JSON.parse(fileData);
        return reports.sort((a: { id: number }, b: { id: number }) => b.id - a.id);
    } catch {
        return [];
    }
}

export async function getReportById(id: number) {
    try {
        const fileData = await fs.readFile(DATA_FILE_PATH, 'utf-8');
        const reports = JSON.parse(fileData);
        return reports.find((r: { id: number }) => r.id === id) || null;
    } catch {
        return null;
    }
}

export async function updateReportStatus(id: number, newStatus: string) {
    try {
        const fileData = await fs.readFile(DATA_FILE_PATH, 'utf-8');
        const reports = JSON.parse(fileData);
        const index = reports.findIndex((r: { id: number }) => r.id === id);
        if (index === -1) return { success: false, error: 'Report not found' };
        reports[index].status = newStatus;
        await fs.writeFile(DATA_FILE_PATH, JSON.stringify(reports, null, 2));
        return { success: true };
    } catch (error) {
        return { success: false, error: 'Failed to update' };
    }
}

// ─── REVIEWS ──────────────────────────────────────────

export interface Review {
    id: number;
    reportId: number;
    userName: string;
    rating: number; // 1-5
    comment: string;
    date: string;
}

async function loadReviews(): Promise<Review[]> {
    try {
        const data = await fs.readFile(REVIEWS_FILE, 'utf-8');
        return JSON.parse(data);
    } catch {
        return [];
    }
}

async function saveReviews(reviews: Review[]) {
    await fs.writeFile(REVIEWS_FILE, JSON.stringify(reviews, null, 2));
}

export async function submitReview(reportId: number, userName: string, rating: number, comment: string) {
    if (!comment || rating < 1 || rating > 5) {
        return { success: false, error: 'Invalid review data' };
    }

    const review: Review = {
        id: Date.now(),
        reportId,
        userName: userName || 'Anonymous',
        rating,
        comment,
        date: new Date().toISOString().split('T')[0],
    };

    const reviews = await loadReviews();
    reviews.push(review);
    await saveReviews(reviews);
    return { success: true, review };
}

export async function getReviewsForReport(reportId: number): Promise<Review[]> {
    const reviews = await loadReviews();
    return reviews
        .filter((r) => r.reportId === reportId)
        .sort((a, b) => b.id - a.id);
}

export async function getReviewCounts(): Promise<Record<number, { count: number; avgRating: number }>> {
    const reviews = await loadReviews();
    const map: Record<number, { count: number; totalRating: number }> = {};
    for (const r of reviews) {
        if (!map[r.reportId]) map[r.reportId] = { count: 0, totalRating: 0 };
        map[r.reportId].count++;
        map[r.reportId].totalRating += r.rating;
    }
    const result: Record<number, { count: number; avgRating: number }> = {};
    for (const [id, data] of Object.entries(map)) {
        result[Number(id)] = { count: data.count, avgRating: Math.round((data.totalRating / data.count) * 10) / 10 };
    }
    return result;
}

// ─── CHAT ─────────────────────────────────────────────

export interface ChatMessage {
    id: number;
    reportId: number;
    senderRole: 'admin' | 'user';
    senderName: string;
    message: string;
    timestamp: string;
}

async function loadChats(): Promise<ChatMessage[]> {
    try {
        const data = await fs.readFile(CHATS_FILE, 'utf-8');
        return JSON.parse(data);
    } catch {
        return [];
    }
}

async function saveChats(chats: ChatMessage[]) {
    await fs.writeFile(CHATS_FILE, JSON.stringify(chats, null, 2));
}

export async function sendChatMessage(reportId: number, senderRole: 'admin' | 'user', senderName: string, message: string) {
    if (!message.trim()) return { success: false, error: 'Message is empty' };

    const chatMsg: ChatMessage = {
        id: Date.now(),
        reportId,
        senderRole,
        senderName,
        message: message.trim(),
        timestamp: new Date().toISOString(),
    };

    const chats = await loadChats();
    chats.push(chatMsg);
    await saveChats(chats);
    return { success: true, chatMsg };
}

export async function getChatMessages(reportId: number): Promise<ChatMessage[]> {
    const chats = await loadChats();
    return chats.filter((c) => c.reportId === reportId).sort((a, b) => a.id - b.id);
}

export async function getChatsOverview(): Promise<{ reportId: number; lastMessage: string; unread: number }[]> {
    const chats = await loadChats();
    const map: Record<number, ChatMessage[]> = {};
    for (const c of chats) {
        if (!map[c.reportId]) map[c.reportId] = [];
        map[c.reportId].push(c);
    }
    return Object.entries(map).map(([reportId, messages]) => ({
        reportId: Number(reportId),
        lastMessage: messages[messages.length - 1].message,
        unread: messages.filter(m => m.senderRole === 'user').length,
    }));
}
