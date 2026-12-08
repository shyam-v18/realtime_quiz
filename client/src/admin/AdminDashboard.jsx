import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';
import { useSocketEvent } from '../socket/useSocketEvent.js';
import TeamControlView from './TeamControlView.jsx';

export default function AdminDashboard() {
    const { user, logout } = useAuth();
    const { socket } = useSocket();
    const [teams, setTeams] = useState([]);
    const [activeTeam, setActiveTeam] = useState(null);
    const [newTeamName, setNewTeamName] = useState('');

    useSocketEvent('admin:teams-list', (list) => setTeams(list));

    useEffect(() => {
        if (socket) socket.emit('admin:get-teams');
    }, [socket]);

    const createTeam = (e) => {
        e.preventDefault();
        if (!newTeamName.trim()) return;
        socket.emit('admin:create-team', { name: newTeamName }, () => setNewTeamName(''));
    };

    const enterTeam = (team) => {
        socket.emit('admin:join-team', { teamId: team._id }, (ack) => {
            if (ack?.ok) setActiveTeam(team);
        });
    };

    if (activeTeam) {
        return <TeamControlView team={activeTeam} onBack={() => setActiveTeam(null)} />;
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6">
            <div className="max-w-4xl mx-auto space-y-6">
                <header className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-slate-800">Admin Dashboard</h1>
                    <button onClick={logout} className="text-sm text-red-600 hover:underline">Logout</button>
                </header>

                <div className="bg-white p-6 rounded-2xl shadow-sm">
                    <h2 className="text-lg font-bold mb-4">Create New Team</h2>
                    <form onSubmit={createTeam} className="flex gap-2">
                        <input
                            value={newTeamName} onChange={(e) => setNewTeamName(e.target.value)}
                            placeholder="Team Name" className="flex-1 border p-2 rounded"
                        />
                        <button className="bg-indigo-600 text-white px-4 py-2 rounded">Create</button>
                    </form>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {teams.map(t => (
                        <div key={t._id} className="bg-white p-4 rounded-xl shadow border hover:border-indigo-400 cursor-pointer" onClick={() => enterTeam(t)}>
                            <h3 className="font-bold text-lg">{t.name}</h3>
                            <p className="text-sm text-slate-500">Code: <span className="font-mono font-bold text-indigo-600">{t.joinCode}</span></p>
                            <p className="text-xs mt-2 uppercase font-bold text-slate-400">{t.status}</p>
                        </div>
                    ))}
                    {teams.length === 0 && <p className="text-slate-500 col-span-3">No teams yet. Create one above.</p>}
                </div>
            </div>
        </div>
    );
}