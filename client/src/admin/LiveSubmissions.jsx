import { useState } from 'react';
import { useSocket } from '../context/SocketContext.jsx';
import { useSocketEvent } from '../socket/useSocketEvent.js';

export default function LiveSubmissions() {
    const { socket } = useSocket();
    const [submissions, setSubmissions] = useState([]);

    useSocketEvent('admin:new-submission', (sub) => {
        setSubmissions((prev) => {
            if (prev.find(s => s._id === sub._id)) return prev;
            return [...prev, sub];
        });
    });

    useSocketEvent('admin:submission-updated', (updatedSub) => {
        setSubmissions((prev) => prev.map(s => s._id === updatedSub._id ? updatedSub : s));
    });

    const evaluate = (id, status) => {
        socket.emit('admin:evaluate-submission', { submissionId: id, status });
    };

    if (submissions.length === 0) return null;

    return (
        <section className="bg-slate-900 rounded-3xl shadow-2xl p-6 border-4 border-slate-700">
            <h2 className="text-2xl font-game text-yellow-400 mb-6 flex items-center gap-3">
                <span className="w-4 h-4 rounded-full bg-red-500 animate-ping"></span>
                CONTESTANT ANSWERS
            </h2>

            <ul className="space-y-4">
                {submissions.map(sub => (
                    <li key={sub._id} className={`p-6 rounded-2xl border-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 transition-all duration-300 ${sub.status === 'correct' ? 'bg-green-900 border-green-500 shadow-[0_0_30px_rgba(34,197,94,0.3)]' :
                            sub.status === 'wrong' ? 'bg-red-900 border-red-500 shadow-[0_0_30px_rgba(239,68,68,0.3)]' : 'bg-slate-800 border-slate-600'
                        }`}>
                        <div>
                            <p className="font-game text-lg text-slate-400 mb-1">{sub.studentName}</p>
                            <p className="text-3xl font-game text-white uppercase">"{sub.submittedText}"</p>
                        </div>

                        {sub.status === 'pending' ? (
                            <div className="flex gap-4 shrink-0">
                                <button
                                    onClick={() => evaluate(sub._id, 'correct')}
                                    className="bg-green-500 hover:bg-green-400 text-white p-6 rounded-2xl font-bold text-4xl shadow-[0_8px_0_rgb(21,128,61)] hover:shadow-[0_4px_0_rgb(21,128,61)] hover:translate-y-1 transition-all"
                                >
                                    ✅
                                </button>
                                <button
                                    onClick={() => evaluate(sub._id, 'wrong')}
                                    className="bg-red-500 hover:bg-red-400 text-white p-6 rounded-2xl font-bold text-4xl shadow-[0_8px_0_rgb(153,27,27)] hover:shadow-[0_4px_0_rgb(153,27,27)] hover:translate-y-1 transition-all"
                                >
                                    ❌
                                </button>
                            </div>
                        ) : (
                            <div className={`font-game text-3xl px-8 py-4 rounded-xl ${sub.status === 'correct' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                                }`}>
                                {sub.status === 'correct' ? `+${sub.points}` : 'STRIKE!'}
                            </div>
                        )}
                    </li>
                ))}
            </ul>
        </section>
    );
}