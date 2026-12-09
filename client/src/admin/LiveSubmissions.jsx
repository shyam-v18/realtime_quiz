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
        <section className="bg-white rounded-2xl shadow-lg p-6 border-2 border-indigo-100">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></span>
                Live Student Answers
            </h2>
            <ul className="space-y-3">
                {submissions.map(sub => (
                    <li key={sub._id} className={`p-4 rounded-xl border-2 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${sub.status === 'correct' ? 'bg-green-50 border-green-200' :
                            sub.status === 'wrong' ? 'bg-red-50 border-red-200' : 'bg-slate-50 border-slate-200'
                        }`}>
                        <div>
                            <p className="font-bold text-slate-800">{sub.studentName}</p>
                            <p className="text-lg text-slate-600 font-medium mt-1">"{sub.submittedText}"</p>
                        </div>

                        {sub.status === 'pending' ? (
                            <div className="flex gap-2 shrink-0">
                                <button
                                    onClick={() => evaluate(sub._id, 'correct')}
                                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-bold text-xl shadow-md transition-all active:scale-95"
                                >
                                    ✅
                                </button>
                                <button
                                    onClick={() => evaluate(sub._id, 'wrong')}
                                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-bold text-xl shadow-md transition-all active:scale-95"
                                >
                                    ❌
                                </button>
                            </div>
                        ) : (
                            <div className="font-bold text-lg uppercase tracking-wider px-4 py-2 rounded-lg bg-white/50">
                                {sub.status === 'correct' ? `✅ ${sub.points}` : '❌ Wrong'}
                            </div>
                        )}
                    </li>
                ))}
            </ul>
        </section>
    );
}