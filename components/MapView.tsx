'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Link from 'next/link';
import { Flame, Layers, MapPin, Filter, X } from 'lucide-react';

// Fix default marker icon (Leaflet bug with bundlers)
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Category colors for markers
const CATEGORY_COLORS: Record<string, string> = {
    'Roads & Potholes': '#EF4444',
    'Sanitation & Garbage': '#F59E0B',
    'Street Lighting': '#8B5CF6',
    'Water Supply': '#3B82F6',
    'Public Safety': '#EC4899',
    'Other': '#6B7280',
};

function createCategoryIcon(category: string) {
    const color = CATEGORY_COLORS[category] || CATEGORY_COLORS['Other'];
    return L.divIcon({
        html: `<div style="
            background: ${color};
            width: 28px;
            height: 28px;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            border: 3px solid white;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        "></div>`,
        className: '',
        iconSize: [28, 28],
        iconAnchor: [14, 28],
        popupAnchor: [0, -28],
    });
}

// Custom cluster icon
function createClusterIcon(cluster: any) {
    const count = cluster.getChildCount();
    let size = 'small';
    let dim = 36;
    if (count >= 100) { size = 'large'; dim = 52; }
    else if (count >= 10) { size = 'medium'; dim = 44; }

    return L.divIcon({
        html: `<div style="
            background: linear-gradient(135deg, #3B82F6, #6366F1);
            color: white;
            width: ${dim}px;
            height: ${dim}px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 800;
            font-size: ${count >= 100 ? '14' : '13'}px;
            border: 3px solid white;
            box-shadow: 0 3px 12px rgba(59,130,246,0.4);
        ">${count}</div>`,
        className: '',
        iconSize: [dim, dim],
        iconAnchor: [dim / 2, dim / 2],
    });
}

// Heatmap layer component
function HeatmapLayer({ points, show }: { points: [number, number, number][]; show: boolean }) {
    const map = useMap();
    const heatRef = useRef<L.Layer | null>(null);

    useEffect(() => {
        if (!show) {
            if (heatRef.current) {
                map.removeLayer(heatRef.current);
                heatRef.current = null;
            }
            return;
        }

        // Dynamic import of leaflet.heat
        import('leaflet.heat').then(() => {
            if (heatRef.current) {
                map.removeLayer(heatRef.current);
            }
            // @ts-ignore — leaflet.heat extends L
            const heat = L.heatLayer(points, {
                radius: 30,
                blur: 20,
                maxZoom: 17,
                max: 1.0,
                gradient: {
                    0.2: '#2196F3',
                    0.4: '#4CAF50',
                    0.6: '#FFEB3B',
                    0.8: '#FF9800',
                    1.0: '#F44336',
                },
            });
            heat.addTo(map);
            heatRef.current = heat;
        });

        return () => {
            if (heatRef.current) {
                map.removeLayer(heatRef.current);
                heatRef.current = null;
            }
        };
    }, [map, points, show]);

    return null;
}

interface MapReport {
    id: number;
    title: string;
    category: string;
    status: string;
    lat: number;
    lng: number;
    location: string;
}

interface MapViewProps {
    reports: MapReport[];
}

const CATEGORIES = [
    'Roads & Potholes',
    'Sanitation & Garbage',
    'Street Lighting',
    'Water Supply',
    'Public Safety',
    'Other',
];

export default function MapView({ reports }: MapViewProps) {
    const [showHeatmap, setShowHeatmap] = useState(false);
    const [selectedCategories, setSelectedCategories] = useState<Set<string>>(new Set(CATEGORIES));
    const [showFilters, setShowFilters] = useState(false);

    const filteredReports = useMemo(
        () => reports.filter(r => selectedCategories.has(r.category)),
        [reports, selectedCategories]
    );

    const heatPoints: [number, number, number][] = useMemo(
        () => filteredReports.map(r => [r.lat, r.lng, 0.7]),
        [filteredReports]
    );

    // Calculate center from reports, default to India center
    const center = useMemo(() => {
        if (reports.length === 0) return { lat: 20.5937, lng: 78.9629 };
        const avgLat = reports.reduce((s, r) => s + r.lat, 0) / reports.length;
        const avgLng = reports.reduce((s, r) => s + r.lng, 0) / reports.length;
        return { lat: avgLat, lng: avgLng };
    }, [reports]);

    function toggleCategory(cat: string) {
        setSelectedCategories(prev => {
            const next = new Set(prev);
            if (next.has(cat)) next.delete(cat);
            else next.add(cat);
            return next;
        });
    }

    const statusBadge = (status: string) => {
        switch (status) {
            case 'Resolved': return 'bg-green-100 text-green-700';
            case 'In Progress': return 'bg-blue-100 text-blue-700';
            default: return 'bg-yellow-100 text-yellow-700';
        }
    };

    return (
        <div className="relative h-full w-full">
            {/* Map */}
            <MapContainer
                center={[center.lat, center.lng]}
                zoom={reports.length === 1 ? 13 : 6}
                className="h-full w-full z-0"
                style={{ minHeight: '100%' }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Heatmap layer */}
                <HeatmapLayer points={heatPoints} show={showHeatmap} />

                {/* Clustered markers */}
                {!showHeatmap && (
                    <MarkerClusterGroup
                        chunkedLoading
                        iconCreateFunction={createClusterIcon}
                        maxClusterRadius={50}
                        spiderfyOnMaxZoom
                        showCoverageOnHover={false}
                    >
                        {filteredReports.map(report => (
                            <Marker
                                key={report.id}
                                position={[report.lat, report.lng]}
                                icon={createCategoryIcon(report.category)}
                            >
                                <Popup>
                                    <div className="min-w-[200px]">
                                        <h3 className="font-bold text-gray-900 text-sm mb-1">{report.title}</h3>
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${statusBadge(report.status)}`}>
                                                {report.status}
                                            </span>
                                            <span className="text-xs text-gray-500">{report.category}</span>
                                        </div>
                                        <p className="text-xs text-gray-500 flex items-center gap-1 mb-2">
                                            <MapPin className="w-3 h-3" /> {report.location}
                                        </p>
                                        <Link
                                            href={`/report/${report.id}`}
                                            className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline"
                                        >
                                            View Details →
                                        </Link>
                                    </div>
                                </Popup>
                            </Marker>
                        ))}
                    </MarkerClusterGroup>
                )}
            </MapContainer>

            {/* Floating Controls */}
            <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
                {/* Heatmap Toggle */}
                <button
                    onClick={() => setShowHeatmap(!showHeatmap)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm shadow-lg backdrop-blur-md transition-all duration-300 ${showHeatmap
                        ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-orange-500/30'
                        : 'bg-white/90 text-gray-700 hover:bg-white border border-gray-200'
                        }`}
                >
                    <Flame className="w-4 h-4" />
                    {showHeatmap ? 'Hide Heatmap' : 'Show Heatmap'}
                </button>

                {/* Filter Toggle */}
                <button
                    onClick={() => setShowFilters(!showFilters)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm shadow-lg backdrop-blur-md transition-all duration-300 ${showFilters
                        ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-blue-500/30'
                        : 'bg-white/90 text-gray-700 hover:bg-white border border-gray-200'
                        }`}
                >
                    <Filter className="w-4 h-4" />
                    Filters
                </button>
            </div>

            {/* Filter Panel */}
            {showFilters && (
                <div className="absolute top-28 right-4 z-[1000] bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-100 p-5 w-64">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="font-bold text-gray-900 text-sm">Filter by Category</h3>
                        <button onClick={() => setShowFilters(false)} className="text-gray-400 hover:text-gray-600">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                    <div className="space-y-2">
                        {CATEGORIES.map(cat => (
                            <label key={cat} className="flex items-center gap-2.5 cursor-pointer group">
                                <input
                                    type="checkbox"
                                    checked={selectedCategories.has(cat)}
                                    onChange={() => toggleCategory(cat)}
                                    className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                />
                                <span
                                    className="w-3 h-3 rounded-full flex-shrink-0"
                                    style={{ backgroundColor: CATEGORY_COLORS[cat] }}
                                />
                                <span className="text-sm text-gray-700 group-hover:text-gray-900">{cat}</span>
                            </label>
                        ))}
                    </div>
                    <div className="mt-3 pt-3 border-t border-gray-100 flex gap-2">
                        <button
                            onClick={() => setSelectedCategories(new Set(CATEGORIES))}
                            className="flex-1 text-xs font-semibold text-blue-600 hover:text-blue-800 py-1"
                        >
                            Select All
                        </button>
                        <button
                            onClick={() => setSelectedCategories(new Set())}
                            className="flex-1 text-xs font-semibold text-red-500 hover:text-red-700 py-1"
                        >
                            Clear All
                        </button>
                    </div>
                </div>
            )}

            {/* Stats Bar */}
            <div className="absolute bottom-4 left-4 z-[1000] bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-100 px-5 py-3">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-bold text-gray-900">{filteredReports.length}</span>
                        <span className="text-xs text-gray-500">reports shown</span>
                    </div>
                    <div className="w-px h-5 bg-gray-200" />
                    <div className="flex items-center gap-3 text-xs">
                        <span className="flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-yellow-400" />
                            {filteredReports.filter(r => r.status === 'Pending').length} Pending
                        </span>
                        <span className="flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-blue-500" />
                            {filteredReports.filter(r => r.status === 'In Progress').length} Active
                        </span>
                        <span className="flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-green-500" />
                            {filteredReports.filter(r => r.status === 'Resolved').length} Resolved
                        </span>
                    </div>
                </div>
            </div>

            {/* Legend */}
            <div className="absolute bottom-4 right-4 z-[1000] bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-100 px-4 py-3">
                <p className="text-xs font-bold text-gray-700 mb-2 flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5" /> Legend
                </p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    {CATEGORIES.map(cat => (
                        <div key={cat} className="flex items-center gap-1.5">
                            <span
                                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                                style={{ backgroundColor: CATEGORY_COLORS[cat] }}
                            />
                            <span className="text-xs text-gray-600 truncate">{cat}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
