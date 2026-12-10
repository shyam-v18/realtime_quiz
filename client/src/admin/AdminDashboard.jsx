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
        <div className="min-h-screen bg-blue-950 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900 to-blue-950 p-6">
            <div className="max-w-5xl mx-auto space-y-8">

                <header className="flex justify-between items-center border-b-2 border-blue-800 pb-6">
                    <div>
                        <h1 className="text-4xl font-game text-yellow-400 drop-shadow-md uppercase tracking-wide">Host Dashboard</h1>
                        <p className="text-blue-300 font-medium mt-1">Signed in as {user?.username}</p>
                    </div>
                    <button onClick={logout} className="bg-red-600 hover:bg-red-500 text-white font-game px-6 py-2 rounded-xl shadow-[0_4px_0_rgb(153,27,27)] hover:shadow-[0_2px_0_rgb(153,27,27)] hover:translate-y-0.5 transition-all">
                        LOGOUT
                    </button>
                </header>

                {/* Create Team Podium */}
                <div className="bg-blue-900 border-4 border-blue-700 p-8 rounded-3xl shadow-xl">
                    <h2 className="text-2xl font-game text-white mb-6 uppercase tracking-wider">Create New Team</h2>
                    <form onSubmit={createTeam} className="flex flex-col sm:flex-row gap-4">
                        <input
                            value={newTeamName}
                            onChange={(e) => setNewTeamName(e.target.value)}
                            placeholder="Enter Team Name..."
                            className="flex-1 bg-blue-950 border-2 border-blue-700 text-white font-medium text-lg rounded-xl px-4 py-3 focus:outline-none focus:border-yellow-400 transition-all placeholder-blue-800"
                        />
                        <button className="bg-yellow-500 hover:bg-yellow-400 text-blue-950 font-game text-xl px-8 py-3 rounded-xl shadow-[0_6px_0_rgb(161,98,7)] hover:shadow-[0_3px_0_rgb(161,98,7)] hover:translate-y-1 transition-all">
                            CREATE
                        </button>
                    </form>
                </div>

                {/* Team Boards */}
                <div>
                    <h2 className="text-2xl font-game text-yellow-400 mb-6 uppercase tracking-wider">Your Active Teams</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                        {teams.map(t => (
                            <div
                                key={t._id}
                                onClick={() => enterTeam(t)}
                                className="bg-blue-800 border-4 border-blue-600 hover:border-yellow-400 p-6 rounded-2xl cursor-pointer shadow-lg hover:shadow-[0_0_30px_rgba(250,204,21,0.2)] transition-all group relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 bg-blue-900 text-blue-400 text-xs font-bold px-3 py-1 rounded-bl-lg uppercase border-b-2 border-l-2 border-blue-700">
                                    {t.status}
                                </div>
                                <h3 className="font-game text-2xl text-white mb-2 truncate pr-16">{t.name}</h3>
                                <p className="text-sm text-blue-300 font-medium mb-4">JOIN CODE</p>
                                <div className="bg-blue-950 border border-blue-700 text-yellow-400 font-game text-2xl text-center py-2 rounded-xl tracking-widest group-hover:border-yellow-500/50 transition-colors">
                                    {t.joinCode}
                                </div>
                            </div>
                        ))}
                        {teams.length === 0 && <p className="text-blue-400 font-medium col-span-3 text-lg italic">No teams yet. Create your first team above.</p>}
                    </div>
                </div>

            </div>
        </div>
    );
}