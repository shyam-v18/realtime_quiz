import { useState, useEffect } from 'react';
import { useSocket } from '../context/SocketContext.jsx';
import { useSocketEvent } from '../socket/useSocketEvent.js';
import QuizControlPanel from './QuizControlPanel.jsx';
import QuestionForm from './QuestionForm.jsx';
import QuestionList from './QuestionList.jsx';
import LiveSubmissions from './LiveSubmissions.jsx';

export default function TeamControlView({ team, onBack }) {
    const { socket } = useSocket();
    const [editing, setEditing] = useState(null);
    const [pending, setPending] = useState([]);

    useEffect(() => {
        socket.emit('admin:get-pending', { teamId: team._id });
    }, [socket, team._id]);

    useSocketEvent('admin:pending-list', (list) => setPending(list));

    useSocketEvent('student:join-request', (student) => {
        setPending((prev) => {
            if (prev.find(p => p._id === student._id)) return prev;
            return [...prev, student];
        });
    });

    useSocketEvent('admin:student-approved', ({ studentId }) => {
        setPending((prev) => prev.filter(p => p._id !== studentId));
    });

    const acceptStudent = (studentId) => {
        if (!studentId) return alert('Error: Student ID is missing.');
        socket.emit('admin:accept-student', { studentId }, (ack) => {
            if (!ack?.ok) alert(ack?.message || 'Failed to accept student');
        });
    };

    return (
        <div className="min-h-screen bg-blue-950 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900 to-blue-950 p-6">
            <div className="max-w-4xl mx-auto space-y-8">

                <div className="flex justify-between items-center">
                    <button onClick={onBack} className="bg-blue-800 hover:bg-blue-700 text-white font-game px-6 py-2 rounded-xl transition-all border-2 border-blue-600">
                        ← BACK TO TEAMS
                    </button>
                    <button onClick={() => window.location.reload()} className="text-blue-400 text-sm hover:text-white underline">Refresh</button>
                </div>

                <div className="bg-yellow-500 text-blue-950 p-8 rounded-3xl shadow-[0_0_40px_rgba(250,204,21,0.4)] flex justify-between items-center relative overflow-hidden border-8 border-yellow-600">
                    <div className="relative z-10">
                        <h1 className="text-4xl font-game uppercase drop-shadow-sm">{team.name}</h1>
                        <p className="font-bold text-lg mt-1 tracking-wide">JOIN CODE: <span className="font-mono text-2xl bg-blue-950 text-yellow-400 px-4 py-1 rounded-lg ml-2">{team.joinCode}</span></p>
                    </div>
                </div>

                {/* Pending Students Podium */}
                <section className="bg-blue-900 rounded-3xl shadow-xl p-6 border-4 border-blue-700">
                    <h2 className="text-2xl font-game text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-yellow-400 animate-pulse"></span>
                        Waiting Room ({pending.length})
                    </h2>
                    {pending.length === 0 ? (
                        <p className="text-blue-400 font-medium italic">No students waiting to join...</p>
                    ) : (
                        <ul className="space-y-3">
                            {pending.map(s => (
                                <li key={s._id} className="bg-blue-800 p-4 rounded-xl flex justify-between items-center border border-blue-600">
                                    <span className="font-game text-xl text-yellow-400 tracking-wider">{s.username}</span>
                                    <button
                                        onClick={() => acceptStudent(s._id)}
                                        className="bg-green-500 hover:bg-green-400 text-white font-game px-6 py-2 rounded-lg shadow-[0_4px_0_rgb(21,128,61)] hover:shadow-[0_2px_0_rgb(21,128,61)] hover:translate-y-0.5 transition-all"
                                    >
                                        LET IN
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <QuizControlPanel teamId={team._id} />
                <LiveSubmissions />

                {/* Question Management (Wrapped in dark theme container) */}
                <div className="bg-blue-900 rounded-3xl shadow-xl p-6 border-4 border-blue-700 space-y-6">
                    <h2 className="text-2xl font-game text-white uppercase tracking-wider">Question Board</h2>
                    <QuestionForm teamId={team._id} editing={editing} onCancelEdit={() => setEditing(null)} />
                    <QuestionList teamId={team._id} onEdit={setEditing} />
                </div>

            </div>
        </div>
    );
}