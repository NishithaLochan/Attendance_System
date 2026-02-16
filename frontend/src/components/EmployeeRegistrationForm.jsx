import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import WebcamCapture from '../components/WebcamCapture';
import api from '../services/api';
import { UserPlus, CheckCircle, XCircle, User, Mail, Lock, Hash, ShieldCheck, Eye, EyeOff } from 'lucide-react';

export default function EmployeeRegistrationForm({ onSuccess }) {
    const [formData, setFormData] = useState({
        employee_id: '',
        name: '',
        email: '',
        password: '',
        role: 'employee'
    });
    const [faceImage, setFaceImage] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.name === 'employee_id' ? e.target.value.toUpperCase() : e.target.value
        });
    };

    const handleCapture = (imageData, location) => {
        setFaceImage(imageData);
        setSuccess('Face profile captured successfully!');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!faceImage) {
            setError('Please capture face profile to proceed');
            return;
        }

        setLoading(true);

        try {
            const response = await api.post('/api/register', {
                ...formData,
                face_image: faceImage
            });

            setSuccess(`Employee ${response.data.name} (ID: ${response.data.employee_id}) registered!`);

            setFormData({
                employee_id: '',
                name: '',
                email: '',
                password: '',
                role: 'employee'
            });
            setFaceImage(null);

            if (onSuccess) {
                onSuccess();
            }
        } catch (err) {
            setError(err.response?.data?.detail || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-8">
            {/* Form Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-400 px-1 uppercase tracking-wider">Employee ID</label>
                    <div className="relative">
                        <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-400" />
                        <input
                            type="text"
                            name="employee_id"
                            value={formData.employee_id}
                            onChange={handleInputChange}
                            className="input-dark w-full pl-12"
                            placeholder="EMP001"
                            required
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-400 px-1 uppercase tracking-wider">Full Name</label>
                    <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-400" />
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            className="input-dark w-full pl-12"
                            placeholder="John Doe"
                            required
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-400 px-1 uppercase tracking-wider">Email Address</label>
                    <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-400" />
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            className="input-dark w-full pl-12"
                            placeholder="john@example.com"
                            required
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-400 px-1 uppercase tracking-wider">Access Password</label>
                    <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-400" />
                        <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            value={formData.password}
                            onChange={handleInputChange}
                            className="input-dark w-full pl-12 pr-12"
                            placeholder="••••••••"
                            required
                            minLength={6}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-400 transition-colors focus:outline-none"
                        >
                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                    </div>
                </div>

                <div className="space-y-2 col-span-1 md:col-span-2">
                    <label className="text-sm font-bold text-slate-400 px-1 uppercase tracking-wider">System Role</label>
                    <div className="relative">
                        <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-400" />
                        <select
                            name="role"
                            value={formData.role}
                            onChange={handleInputChange}
                            className="input-dark w-full pl-12 appearance-none cursor-pointer"
                            required
                        >
                            <option value="employee">Standard Employee</option>
                            <option value="hr">HR Administrator</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Face Capture Section */}
            <div className="space-y-4">
                <label className="text-sm font-bold text-slate-400 px-1 uppercase tracking-wider">Identity Profile Photo</label>
                {!faceImage ? (
                    <div className="bg-slate-950/40 rounded-3xl p-4 border-2 border-dashed border-white/5">
                        <WebcamCapture onCapture={handleCapture} buttonText="Initialize Camera" />
                    </div>
                ) : (
                    <div className="relative group">
                        <div className="rounded-3xl overflow-hidden ring-4 ring-indigo-500/20 shadow-2xl relative">
                            <img src={faceImage} alt="Profile" className="w-full grayscale-[0.5] hover:grayscale-0 transition-all duration-500" />
                            <div className="absolute top-4 right-4 bg-emerald-500 text-white px-4 py-2 rounded-full flex items-center gap-2 text-sm font-bold shadow-lg shadow-emerald-500/30">
                                <CheckCircle className="w-4 h-4" />
                                Face Verified
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setFaceImage(null)}
                            className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-md text-white border border-white/20 px-8 py-3 rounded-2xl hover:bg-white/20 transition-all"
                        >
                            Reset Photo
                        </button>
                    </div>
                )}
            </div>

            {/* Message Display */}
            {error && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-6 rounded-3xl flex items-center gap-4 animate-fade-in">
                    <XCircle className="w-6 h-6 shrink-0" />
                    <span className="font-bold">{error}</span>
                </div>
            )}

            {success && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-6 rounded-3xl flex items-center gap-4 animate-fade-in">
                    <CheckCircle className="w-6 h-6 shrink-0" />
                    <span className="font-bold">{success}</span>
                </div>
            )}

            {/* Submission */}
            <button
                type="submit"
                disabled={loading || !faceImage}
                className="btn-gradient w-full py-5 rounded-3xl flex items-center justify-center gap-3 text-xl font-black tracking-wide"
            >
                {loading ? (
                    <span className="loading loading-spinner"></span>
                ) : (
                    <>
                        <UserPlus className="w-6 h-6" />
                        Finalize Registration
                    </>
                )}
            </button>
        </form>
    );
}
