import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';
import { useSocketEvent } from '../socket/useSocketEvent.js';

export default function WaitingRoom() {
    const { user, logout } = useAuth();
    const { socket, connected } = useSocket();
    const navigate = useNavigate();
    const [rejected, setRejected] = useState(false);



    // Approval arrives → jump straight into the quiz room
    useSocketEvent('student:approved', () => {
        navigate('/quiz', { replace: true });
    });

    useSocketEvent('student:rejected', () => {
        setRejected(true);
    });

    // If the socket reconnects mid-wait, ask the server to re-notify admins.
    // (server already does this on connect — this is just a safety net)
    useEffect(() => {
        if (connected && socket) {
            // no-op: server handles re-notify on connect
        }
    }, [connected, socket]);

    if (rejected) {
        return (
            <div className="min-h-screen flex items-center justify-center p-6">
                <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full text-center space-y-4">
                    <div className="text-5xl">🚫</div>
                    <h1 className="text-xl font-semibold text-slate-800">
                        Request Rejected
                    </h1>
                    <p className="text-sm text-slate-500">
                        The admin rejected <strong>{user?.username}</strong>.
                    </p>
                    <button
                        onClick={logout}
                        className="w-full bg-slate-800 hover:bg-slate-900 text-white rounded-lg py-2 text-sm"
                    >
                        Back to login
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
            <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin" />
                <h1 className="text-xl font-semibold text-slate-800">
                    Waiting for admin approval...
                </h1>
                <p className="text-sm text-slate-500">
                    Signed in as <strong>{user?.username}</strong>
                </p>
                <p className="text-xs flex items-center justify-center gap-1.5">
                    <span
                        className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-red-400'
                            }`}
                    />
                    <span className="text-slate-500">
                        {connected ? 'Connected to server' : 'Reconnecting...'}
                    </span>
                </p>
                <button
                    onClick={logout}
                    className="text-sm text-red-600 hover:underline"
                >
                    Cancel & logout
                </button>
            </div>
        </div>
    );
}