import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        // Check if user is logged in on mount
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');

        if (token && savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch (e) {
                console.error('Failed to parse user from storage', e);
                localStorage.removeItem('token');
                localStorage.removeItem('user');
            }
        }
        setLoading(false);
    }, []);

    const login = async (employee_id, password) => {
        try {
            const response = await api.post('/api/login', { employee_id, password });
            const { access_token, user_id, employee_id: empId, name, email: userEmail, role } = response.data;

            const userData = { user_id, employee_id: empId, name, email: userEmail, role };

            localStorage.setItem('token', access_token);
            localStorage.setItem('user', JSON.stringify(userData));

            // Set user state and return data to let caller handle navigation
            // ensuring state is "ready" before navigation
            setUser(userData);
            return { success: true, role };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.detail || 'Login failed'
            };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        navigate('/login');
    };

    const value = {
        user,
        login,
        logout,
        loading,
        isAuthenticated: !!user,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const ProtectedRoute = ({ children, requiredRole }) => {
    const { user, loading } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        // Fallback check to localStorage to prevent race conditions during state transitions
        const savedUser = localStorage.getItem('user');
        const currentUser = user || (savedUser ? JSON.parse(savedUser) : null);

        if (!loading && !currentUser) {
            navigate('/login');
        } else if (!loading && requiredRole && currentUser?.role !== requiredRole) {
            navigate(currentUser?.role === 'hr' ? '/hr' : '/employee');
        }
    }, [user, loading, requiredRole, navigate]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <span className="loading loading-spinner loading-lg text-primary"></span>
            </div>
        );
    }

    return user ? children : null;
};
