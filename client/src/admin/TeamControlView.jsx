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

    // Fetch pending students when opening the team
    useEffect(() => {
        socket.emit('admin:get-pending', { teamId: team._id });
    }, [socket, team._id]);

    useSocketEvent('admin:pending-list', (list) => setPending(list));

    // New student joined
    useSocketEvent('student:join-request', (student) => {
        setPending((prev) => {
            if (prev.find(p => p._id === student._id)) return prev;
            return [...prev, student];
        });
    });

    // Student approved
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
        <div className="min-h-screen bg-slate-50 p-6">
            <div className="max-w-4xl mx-auto space-y-6">

                {/* Header */}
                <button onClick={onBack} className="text-indigo-600 font-bold hover:underline mb-2">
                    ← Back to Teams
                </button>

                <div className="bg-indigo-600 text-white p-6 rounded-2xl shadow-lg flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold">{team.name}</h1>
                        <p className="text-indigo-200">
                            Join Code: <span className="font-mono font-bold text-white tracking-widest">{team.joinCode}</span>
                        </p>
                    </div>
                </div>

                {/* 1. Student Approval Panel */}
                <section className="bg-white rounded-2xl shadow p-6">
                    <h2 className="text-lg font-semibold mb-4 text-slate-800">
                        Pending Students ({pending.length})
                    </h2>
                    {pending.length === 0 ? (
                        <p className="text-sm text-slate-500">No pending requests.</p>
                    ) : (
                        <ul className="divide-y divide-slate-100">
                            {pending.map(s => (
                                <li key={s._id} className="flex justify-between items-center py-3">
                                    <span className="font-medium text-slate-700">{s.username}</span>
                                    <button
                                        onClick={() => acceptStudent(s._id)}
                                        className="bg-green-600 text-white px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-green-700 transition shadow-sm"
                                    >
                                        Accept
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                {/* 2. Quiz Control (Start / Next / End) */}
                <QuizControlPanel teamId={team._id} />

                {/* 3. Live Submissions (Check / Cross Buttons) */}
                <LiveSubmissions />

                {/* 4. Question Management */}
                <QuestionForm teamId={team._id} editing={editing} onCancelEdit={() => setEditing(null)} />
                <QuestionList teamId={team._id} onEdit={setEditing} />

            </div>
        </div>
    );
}