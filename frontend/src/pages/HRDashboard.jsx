import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, Users, History, Camera, Building2, UserPlus, CameraIcon } from 'lucide-react';
import EmployeeRegistrationForm from '../components/EmployeeRegistrationForm';
import AttendanceTable from '../components/AttendanceTable';
import WebcamCapture from '../components/WebcamCapture';
import api from '../services/api';

export default function HRDashboard() {
    const { user, logout } = useAuth();
    const [activeTab, setActiveTab] = useState('history');
    const [attendances, setAttendances] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        if (activeTab === 'history') {
            fetchAttendances();
        }
    }, [activeTab]);

    const fetchAttendances = async () => {
        setLoading(true);
        try {
            const response = await api.get('/api/attendance/logs');
            setAttendances(response.data);
        } catch (error) {
            console.error('Fetch attendances error:', error);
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
            } else {
                setMessage({ type: 'error', text: response.data.message });
            }
        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.detail || 'Failed to mark attendance' });
        } finally {
            setLoading(false);
        }
    };

    const tabs = [
        { id: 'history', label: 'History Logs', icon: History },
        { id: 'register', label: 'Add Employee', icon: UserPlus },
        { id: 'mark', label: 'My Attendance', icon: CameraIcon },
    ];

    return (
        <div className="min-h-screen bg-[#0f172a] text-slate-200 font-sans pb-12">
            <div className="absolute top-0 right-0 w-[40%] h-[30%] bg-indigo-600/10 blur-[100px] pointer-events-none"></div>

            {/* Top Navigation Bar */}
            <nav className="max-w-7xl mx-auto px-6 py-6 animate-fade-in">
                <div className="bg-slate-900/60 backdrop-blur-md border border-white/10 rounded-[2rem] px-8 py-4 flex items-center justify-between shadow-2xl">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/30">
                            <Building2 className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-xl font-bold tracking-tight text-white">HR Dashboard</span>
                    </div>

                    <div className="flex items-center gap-6">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`px-6 py-3 rounded-full text-sm font-bold transition-all ${activeTab === tab.id
                                    ? 'bg-white text-slate-900 shadow-[0_0_20px_rgba(255,255,255,0.3)]'
                                    : 'text-slate-400 hover:text-white'
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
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
                <div className="mb-12">
                    <h1 className="text-6xl font-extrabold mb-4">
                        <span className="text-white">Welcome, </span>
                        <span className="text-gradient">Admin</span>
                    </h1>
                </div>

                {activeTab === 'history' && (
                    <div className="glass-card overflow-hidden">
                        <div className="p-8 border-b border-white/5 flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-white">Attendance History</h2>
                            <button
                                onClick={fetchAttendances}
                                className="btn btn-ghost text-indigo-400 font-bold"
                            >
                                Refresh Logs
                            </button>
                        </div>

                        {loading ? (
                            <div className="p-20 text-center">
                                <span className="loading loading-spinner loading-lg text-indigo-500"></span>
                            </div>
                        ) : (
                            <div className="p-4">
                                <AttendanceTable
                                    attendances={attendances}
                                    showUserColumn={true}
                                    onDeleteSuccess={(id) => setAttendances(prev => prev.filter(a => a.id !== id))}
                                />
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'register' && (
                    <div className="max-w-4xl">
                        <div className="glass-card p-10">
                            <h2 className="text-3xl font-bold text-white mb-8">Register New Employee</h2>
                            <EmployeeRegistrationForm onSuccess={fetchAttendances} />
                        </div>
                    </div>
                )}

                {activeTab === 'mark' && (
                    <div className="max-w-4xl mx-auto">
                        <div className="glass-card p-10 text-center">
                            <h2 className="text-3xl font-bold text-white mb-4">Mark My Attendance</h2>
                            <p className="text-slate-400 mb-8">Verification source requires identity confirmation.</p>

                            {message.text && (
                                <div className={`p-4 rounded-2xl mb-6 font-bold ${message.type === 'success' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                                    {message.text}
                                </div>
                            )}
                            <WebcamCapture onCapture={handleMarkAttendance} buttonText="Mark Presence" />
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
