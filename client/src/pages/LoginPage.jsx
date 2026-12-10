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
        if (user) navigate(user.role === 'admin' ? '/admin' : '/waiting', { replace: true });
    }, [user, navigate]);

    const detectedRole = classifyRole(username);

    const onSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!detectedRole) return setError('Username must end with @admin or @dsc.');
        if (detectedRole === 'admin' && !password) return setError('Admin password is required.');
        if (detectedRole === 'student' && !joinCode) return setError('Team Join Code is required.');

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
        <div className="min-h-screen flex items-center justify-center bg-blue-950 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900 to-blue-950 p-4 font-sans relative overflow-hidden">

            {/* Studio Lights Effect */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1/2 bg-yellow-400/10 blur-[100px] pointer-events-none rounded-full"></div>

            <form onSubmit={onSubmit} className="w-full max-w-md bg-blue-900 border-8 border-yellow-500 rounded-3xl shadow-[0_0_80px_rgba(250,204,21,0.3)] p-8 space-y-6 relative z-10">

                <div className="text-center mb-8">
                    <h1 className="text-5xl font-game text-yellow-400 drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)] tracking-wider uppercase">
                        Family Feud
                    </h1>
                    <p className="text-blue-300 font-game tracking-widest mt-2 uppercase text-sm">Sign in to play</p>
                </div>

                <div>
                    <label className="block text-sm font-bold text-blue-300 mb-1 uppercase tracking-wider">Username</label>
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="name@admin or name@dsc"
                        className="w-full bg-blue-950 border-2 border-blue-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/20 placeholder-blue-800 transition-all font-medium"
                    />
                </div>

                {detectedRole === 'admin' && (
                    <div className="animate-fade-in-up">
                        <label className="block text-sm font-bold text-blue-300 mb-1 uppercase tracking-wider">Host Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-blue-950 border-2 border-blue-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/20 transition-all font-medium"
                        />
                    </div>
                )}

                {detectedRole === 'student' && (
                    <div className="animate-fade-in-up">
                        <label className="block text-sm font-bold text-blue-300 mb-1 uppercase tracking-wider">Team Join Code</label>
                        <input
                            type="text"
                            value={joinCode}
                            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                            placeholder="e.g. A1B2C3"
                            className="w-full bg-blue-950 border-2 border-blue-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/20 uppercase transition-all font-medium tracking-widest"
                            maxLength={6}
                        />
                    </div>
                )}

                {error && (
                    <div className="text-sm font-bold text-red-200 bg-red-900/50 border-2 border-red-700 rounded-xl px-4 py-3 text-center animate-pop">
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={submitting || !detectedRole}
                    className="w-full bg-yellow-500 hover:bg-yellow-400 disabled:bg-slate-700 disabled:text-slate-500 text-blue-950 font-game text-2xl tracking-widest rounded-xl py-4 shadow-[0_6px_0_rgb(161,98,7)] hover:shadow-[0_3px_0_rgb(161,98,7)] hover:translate-y-1 transition-all active:translate-y-2 active:shadow-none uppercase mt-4"
                >
                    {submitting ? 'Entering...' : 'Enter Studio'}
                </button>
            </form>
        </div>
    );
}