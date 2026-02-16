import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, History, Camera, User, Calendar, RotateCcw, CameraIcon } from 'lucide-react';
import AttendanceTable from '../components/AttendanceTable';
import WebcamCapture from '../components/WebcamCapture';
import api from '../services/api';

export default function EmployeeDashboard() {
    const { user, logout } = useAuth();
    const [activeTab, setActiveTab] = useState('history'); // Defaulting to history like mockup
    const [attendances, setAttendances] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [viewAll, setViewAll] = useState(false);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        fetchAttendances();
    }, [viewAll, selectedDate]);

    const fetchAttendances = async () => {
        setLoading(true);
        try {
            // Simplified for now, real app might filter by date on backend
            const response = await api.get('/api/attendance/logs');
            setAttendances(response.data);
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to load attendance records' });
        } finally {
            setLoading(false);
        }
    };

    const handleMarkAttendance = async (imageData, location) => {
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const response = await api.post('/api/attendance/mark', {
                image: imageData,
                latitude: location.latitude,
                longitude: location.longitude
            });

            if (response.data.success) {
                setMessage({ type: 'success', text: response.data.message });
                setActiveTab('history');
                fetchAttendances();
            } else {
                setMessage({ type: 'error', text: response.data.message });
            }
        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.detail || 'Failed to mark attendance' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0f172a] text-slate-200 font-sans pb-12">
            {/* Background Accents */}
            <div className="absolute top-0 right-0 w-[40%] h-[30%] bg-indigo-600/10 blur-[100px] pointer-events-none"></div>

            {/* Top Navigation Bar */}
            <nav className="max-w-7xl mx-auto px-6 py-6 animate-fade-in">
                <div className="bg-slate-900/60 backdrop-blur-md border border-white/10 rounded-[2rem] px-8 py-4 flex items-center justify-between shadow-2xl">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/30">
                            <CameraIcon className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-xl font-bold tracking-tight text-white">Twite AI Technologies</span>
                    </div>

                    <div className="flex items-center gap-8">
                        <button
                            onClick={() => setActiveTab('mark')}
                            className={`text-sm font-semibold transition-all ${activeTab === 'mark' ? 'text-white' : 'text-slate-400 hover:text-white'}`}
                        >
                            Attend
                        </button>
                        <button
                            onClick={() => setActiveTab('history')}
                            className={`px-8 py-3 rounded-full text-sm font-bold transition-all ${activeTab === 'history'
                                ? 'bg-white text-slate-900 shadow-[0_0_20px_rgba(255,255,255,0.3)]'
                                : 'text-slate-400 hover:text-white'
                                }`}
                        >
                            My History
                        </button>
                        <button
                            onClick={logout}
                            className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                        >
                            <LogOut className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-8 mt-12 animate-fade-in" style={{ animationDelay: '0.2s' }}>
                {activeTab === 'history' ? (
                    <>
                        <div className="mb-12">
                            <h1 className="text-6xl font-extrabold mb-4">
                                <span className="text-white">Hello, </span>
                                <span className="text-gradient">{user?.name?.split(' ')[0] || 'Member'}</span>
                            </h1>
                            <p className="text-xl text-slate-400">View your attendance history.</p>
                        </div>

                        {/* Controls Bar */}
                        <div className="flex items-center justify-end gap-6 mb-8 group">
                            {/* View All Toggle */}
                            <div className="flex items-center gap-4 bg-slate-900/40 border border-white/5 py-4 px-6 rounded-3xl">
                                <span className="text-sm font-medium text-slate-400">View All History</span>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={viewAll}
                                        onChange={() => setViewAll(!viewAll)}
                                    />
                                    <div className="w-12 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                                </label>
                            </div>

                            {/* Date & Refresh Picker */}
                            <div className="flex items-center gap-1 bg-slate-900/40 border border-white/5 p-2 rounded-3xl">
                                <div className="flex items-center gap-3 px-6 py-2">
                                    <Calendar className="w-5 h-5 text-indigo-400" />
                                    <input
                                        type="date"
                                        value={selectedDate}
                                        onChange={(e) => setSelectedDate(e.target.value)}
                                        className="bg-transparent text-white font-bold outline-none [color-scheme:dark]"
                                    />
                                </div>
                                <button
                                    onClick={fetchAttendances}
                                    className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-600/40 hover:scale-105 active:scale-95 transition-all"
                                >
                                    <RotateCcw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                                </button>
                            </div>
                        </div>

                        {/* History Container */}
                        <div className="glass-card overflow-hidden">
                            {loading ? (
                                <div className="p-20 text-center">
                                    <span className="loading loading-spinner loading-lg text-indigo-500"></span>
                                </div>
                            ) : (
                                <div className="p-4">
                                    <AttendanceTable
                                        attendances={attendances}
                                        showUserColumn={false}
                                        onDeleteSuccess={(id) => setAttendances(prev => prev.filter(a => a.id !== id))}
                                    />
                                </div>
                            )}

                            {!loading && attendances.length === 0 && (
                                <div className="p-32 text-center text-slate-500 text-2xl font-medium">
                                    No records found for {selectedDate}.
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="max-w-4xl mx-auto">
                        <div className="mb-12 text-center">
                            <h1 className="text-5xl font-extrabold text-white mb-4">Mark Attendance</h1>
                            <p className="text-slate-400">Position your face in the frame to record your presence.</p>
                        </div>

                        <div className="glass-card p-4 overflow-hidden">
                            {message.text && (
                                <div className={`p-4 rounded-2xl mb-4 text-center font-bold ${message.type === 'success' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                                    {message.text}
                                </div>
                            )}
                            <WebcamCapture onCapture={handleMarkAttendance} buttonText="Confirm Attendance" />
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
