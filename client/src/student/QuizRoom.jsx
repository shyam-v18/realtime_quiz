import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';

export default function QuizRoom() {
    const { user, logout } = useAuth();
    const { connected } = useSocket();

    return (
        <div className="min-h-screen p-8 max-w-2xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Quiz Room</h1>
                    <p className="text-sm text-slate-500">
                        Welcome, <strong>{user?.username}</strong>
                    </p>
                </div>
                <button onClick={logout} className="text-sm text-red-600 hover:underline">
                    Logout
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow p-6 space-y-3">
                <p className="text-green-600 font-medium">✅ You're approved!</p>
                <p className="text-sm text-slate-500">
                    The live question UI arrives in Topics 4 & 5.
                </p>
                <p className="text-xs flex items-center gap-1.5">
                    <span
                        className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-red-400'
                            }`}
                    />
                    <span className="text-slate-500">
                        {connected ? 'Live connection active' : 'Disconnected'}
                    </span>
                </p>
            </div>
        </div>
    );
}