import { useEffect, useState } from 'react';
import { useSocket } from '../context/SocketContext.jsx';
import { useSocketEvent } from '../socket/useSocketEvent.js';

export default function QuizControlPanel({ teamId }) {
    const { socket } = useSocket();
    const [session, setSession] = useState({
        status: 'idle',
        currentIndex: -1,
        totalQuestions: 0,
        revealed: false,
        question: null
    });

    // Listen for updates from the server
    useSocketEvent('admin:session-state', (s) => setSession(s));

    // When the panel loads, ask the server for the current state
    useEffect(() => {
        if (socket && teamId) {
            socket.emit('admin:get-session-state');
        }
    }, [socket, teamId]);

    const action = (event) => {
        socket?.emit(event, {}, (ack) => {
            if (!ack?.ok) alert(ack?.message || 'Action failed');
        });
    };

    const isActive = session.status === 'active';
    const isIdleOrEnded = session.status === 'idle' || session.status === 'ended';
    const isLast = session.currentIndex >= session.totalQuestions - 1;

    return (
        <section className="bg-white rounded-2xl shadow p-6 border-2 border-indigo-50">
            <header className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-slate-800">Quiz Control</h2>
                <span className={`px-2 py-1 rounded text-xs font-medium ${isActive ? 'bg-green-100 text-green-700' :
                        session.status === 'ended' ? 'bg-slate-100 text-slate-600' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                    {session.status.toUpperCase()}
                </span>
            </header>

            {isIdleOrEnded && (
                <div className="space-y-3">
                    <button
                        onClick={() => action('admin:start-quiz')}
                        disabled={session.totalQuestions === 0}
                        className="w-full bg-green-600 hover:bg-green-700 disabled:bg-slate-300 text-white font-bold rounded-lg py-3 shadow-md transition-all"
                    >
                        {session.status === 'ended' ? 'Restart Quiz' : 'Start Quiz (Submit to Students)'}
                    </button>
                    {session.totalQuestions === 0 && (
                        <p className="text-xs text-center text-rose-500">Add at least one question below to enable this.</p>
                    )}
                </div>
            )}

            {isActive && session.question && (
                <div className="space-y-4">
                    <p className="text-sm text-slate-500 font-medium">
                        Question {session.currentIndex + 1} of {session.totalQuestions}
                    </p>
                    <p className="font-semibold text-slate-800 bg-slate-50 p-3 rounded-lg border">{session.question.text}</p>

                    <ul className="space-y-2">
                        {session.question.options.map((opt, idx) => (
                            <li key={opt.id} className="px-3 py-2 rounded-lg border border-slate-200 text-slate-700 flex justify-between bg-white shadow-sm">
                                <span><span className="font-bold text-slate-400 mr-2">{idx + 1}.</span>{opt.text}</span>
                                <span className="text-xs text-indigo-500 font-bold bg-indigo-50 px-2 py-1 rounded">{opt.value}</span>
                            </li>
                        ))}
                    </ul>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
                        <button
                            onClick={() => action('admin:reveal-answer')}
                            disabled={session.revealed}
                            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-lg py-2 text-sm font-medium transition-all"
                        >
                            {session.revealed ? 'Values Revealed' : 'Reveal Answer'}
                        </button>
                        <button
                            onClick={() => action('admin:next-question')}
                            disabled={isLast}
                            className="bg-slate-800 hover:bg-slate-900 disabled:bg-slate-300 text-white rounded-lg py-2 text-sm font-medium transition-all"
                        >
                            Next Question
                        </button>
                        <button
                            onClick={() => action('admin:end-quiz')}
                            className="bg-rose-600 hover:bg-rose-700 text-white rounded-lg py-2 text-sm font-medium transition-all"
                        >
                            End Quiz
                        </button>
                    </div>
                </div>
            )}

            {isActive && !session.question && (
                <p className="text-sm text-rose-500">Error: No question loaded.</p>
            )}
        </section>
    );
}