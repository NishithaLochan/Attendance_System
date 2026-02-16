import React, { useState } from 'react';
import { MapPin, CheckCircle, XCircle, Trash2, Maximize2, ImageIcon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

export default function AttendanceTable({ attendances, onDeleteSuccess, showUserColumn = true }) {
    const { user: currentUser } = useAuth();
    const [selectedImage, setSelectedImage] = useState(null);
    const [isDeleting, setIsDeleting] = useState(null);

    if (!attendances || attendances.length === 0) {
        return null; // Handled by parent container for custom messaging
    }

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusBadge = (status) => {
        if (status === 'inside') {
            return (
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold ring-1 ring-emerald-500/20">
                    <CheckCircle className="w-3.5 h-3.5" />
                    Inside Office
                </span>
            );
        } else if (status === 'outside') {
            return (
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-500/10 text-rose-400 text-xs font-bold ring-1 ring-rose-500/20">
                    <XCircle className="w-3.5 h-3.5" />
                    Outside Allowed Area
                </span>
            );
        }
        return <span className="bg-indigo-500/10 text-indigo-400 px-3 py-1.5 rounded-full text-xs font-bold">{status}</span>;
    };

    const handleDelete = async (attendanceId) => {
        if (!window.confirm('Are you sure you want to delete this record permanentally?')) return;

        setIsDeleting(attendanceId);
        try {
            await api.delete(`/api/attendance/${attendanceId}`);
            if (onDeleteSuccess) {
                onDeleteSuccess(attendanceId);
            }
        } catch (err) {
            alert('Failed to delete history record');
        } finally {
            setIsDeleting(null);
        }
    };

    return (
        <div className="w-full">
            <div className="grid grid-cols-12 gap-4 px-8 py-6 text-slate-500 text-xs font-bold uppercase tracking-widest border-b border-white/5">
                <div className="col-span-1">Selfie</div>
                {showUserColumn && <div className="col-span-3">Employee</div>}
                <div className={showUserColumn ? "col-span-3" : "col-span-4"}>Timestamp</div>
                <div className="col-span-2 text-center">Status</div>
                <div className="col-span-2">Location</div>
                <div className="col-span-1 text-right">Action</div>
            </div>

            <div className="divide-y divide-white/5">
                {attendances.map((attendance) => (
                    <div key={attendance.id} className="grid grid-cols-12 gap-4 px-8 py-5 items-center hover:bg-white/[0.02] transition-colors group">
                        <div className="col-span-1">
                            {attendance.image_path ? (
                                <div
                                    className="relative w-12 h-12 rounded-2xl overflow-hidden cursor-pointer ring-2 ring-indigo-500/20 hover:ring-indigo-500 transition-all group/img shadow-xl"
                                    onClick={() => setSelectedImage(`http://localhost:8000${attendance.image_path}`)}
                                >
                                    <img
                                        src={`http://localhost:8000${attendance.image_path}`}
                                        alt="Attendance"
                                        className="w-full h-full object-cover"
                                    />
                                    <div className="absolute inset-0 bg-indigo-900/40 opacity-0 group-hover/img:opacity-100 flex items-center justify-center transition-opacity">
                                        <Maximize2 className="w-4 h-4 text-white" />
                                    </div>
                                </div>
                            ) : (
                                <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center border border-white/5">
                                    <ImageIcon className="w-5 h-5 text-slate-600" />
                                </div>
                            )}
                        </div>

                        {showUserColumn && (
                            <div className="col-span-3">
                                <span className="text-white font-semibold">{attendance.user_name}</span>
                            </div>
                        )}

                        <div className={showUserColumn ? "col-span-3" : "col-span-4"}>
                            <span className="text-slate-400 text-sm">{formatDate(attendance.timestamp)}</span>
                        </div>

                        <div className="col-span-2 flex justify-center">
                            {getStatusBadge(attendance.status)}
                        </div>

                        <div className="col-span-2">
                            {attendance.latitude && (
                                <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium">
                                    <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                                    <span>{attendance.latitude.toFixed(3)}, {attendance.longitude.toFixed(3)}</span>
                                </div>
                            )}
                        </div>

                        <div className="col-span-1 text-right">
                            {(currentUser?.role === 'hr' || currentUser?.user_id === attendance.user_id) && (
                                <button
                                    onClick={() => handleDelete(attendance.id)}
                                    disabled={isDeleting === attendance.id}
                                    className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 transition-all opacity-0 group-hover:opacity-100"
                                >
                                    {isDeleting === attendance.id ? (
                                        <span className="loading loading-spinner loading-xs"></span>
                                    ) : (
                                        <Trash2 className="w-4 h-4" />
                                    )}
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Premium Modal */}
            {selectedImage && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-8 animate-fade-in">
                    <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md" onClick={() => setSelectedImage(null)}></div>
                    <div className="relative max-w-4xl w-full bg-slate-900 rounded-[2.5rem] overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/10 animate-slide-up">
                        <button
                            onClick={() => setSelectedImage(null)}
                            className="absolute right-6 top-6 z-10 w-12 h-12 rounded-full bg-slate-950/50 text-white flex items-center justify-center hover:bg-slate-950 transition-all"
                        >
                            ✕
                        </button>
                        <div className="aspect-video w-full overflow-hidden flex items-center justify-center bg-black">
                            <img
                                src={selectedImage}
                                alt="Observation"
                                className="max-h-full max-w-full object-contain"
                            />
                        </div>
                        <div className="p-8 bg-slate-900 flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-bold text-white mb-1">Observation View</h3>
                                <p className="text-sm text-slate-400">Captured at source of attendance log.</p>
                            </div>
                            <div className="flex items-center gap-2 text-indigo-400 text-sm font-bold">
                                <CheckCircle className="w-4 h-4" />
                                Verified Image
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
