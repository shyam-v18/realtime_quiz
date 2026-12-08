import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { classifyRole } from '../utils/roles.js';

export default function LoginPage() {
    const { login, user } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [joinCode, setJoinCode] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (user) {
            navigate(user.role === 'admin' ? '/admin' : '/waiting', { replace: true });
        }
    }, [user, navigate]);

    const detectedRole = classifyRole(username);

    const onSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!detectedRole) {
            setError('Username must end with @admin or @dsc.');
            return;
        }
        if (detectedRole === 'admin' && !password) {
            setError('Admin password is required.');
            return;
        }
        if (detectedRole === 'student' && !joinCode) {
            setError('Team Join Code is required.');
            return;
        }

        setSubmitting(true);
        try {
            const u = await login(username.trim(), password || undefined, joinCode.trim());
            navigate(u.role === 'admin' ? '/admin' : '/waiting', { replace: true });
        } catch (err) {
            setError(err.message || 'Login failed');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
            <form onSubmit={onSubmit} className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 space-y-5">
                <h1 className="text-2xl font-bold text-slate-800">Sign in to Quiz</h1>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="name@admin or name@dsc"
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500"
                    />
                    {username && (
                        <p className={`mt-1 text-xs ${detectedRole ? 'text-green-600' : 'text-red-600'}`}>
                            {detectedRole ? `Detected role: ${detectedRole}` : 'Invalid username format'}
                        </p>
                    )}
                </div>

                {detectedRole === 'admin' && (
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Admin Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                )}

                {detectedRole === 'student' && (
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Team Join Code</label>
                        <input
                            type="text"
                            value={joinCode}
                            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                            placeholder="e.g. A1B2C3"
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 uppercase focus:ring-2 focus:ring-indigo-500"
                            maxLength={6}
                        />
                    </div>
                )}

                {error && (
                    <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={submitting || !detectedRole}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white font-medium rounded-lg py-2 transition"
                >
                    {submitting ? 'Signing in…' : 'Continue'}
                </button>
            </form>
        </div>
    );
}