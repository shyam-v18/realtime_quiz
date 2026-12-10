import { useEffect, useState } from 'react';
import { useSocket } from '../context/SocketContext.jsx';
import { useSocketEvent } from '../socket/useSocketEvent.js';

export default function QuizControlPanel({ teamId }) {
    const { socket } = useSocket();
    const [session, setSession] = useState({
        status: 'idle',
        currentIndex: -1,
        totalQuestions: 0,
        strikes: 0,
        question: null
    });

    useSocketEvent('admin:session-state', (s) => setSession(s));

    useEffect(() => {
        if (socket && teamId) socket.emit('admin:get-session-state');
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
        <section className="bg-blue-950 rounded-3xl shadow-2xl p-8 border-8 border-blue-900 relative overflow-hidden">

            {/* Background Grid Accent */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>

            <header className="relative flex items-center justify-between mb-8 z-10">
                <h2 className="text-3xl font-game text-yellow-400 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">HOST BOARD</h2>
                <div className="flex items-center gap-4">
                    <span className="text-2xl font-game text-white bg-red-600 px-6 py-2 rounded-xl shadow-lg border-2 border-red-800">
                        STRIKES: {session.strikes}
                    </span>
                </div>
            </header>

            {isIdleOrEnded && (
                <div className="space-y-3 relative z-10 text-center py-12">
                    <button
                        onClick={() => action('admin:start-quiz')}
                        disabled={session.totalQuestions === 0}
                        className="w-full max-w-md mx-auto block bg-yellow-400 hover:bg-yellow-300 disabled:bg-slate-700 disabled:text-slate-500 text-blue-950 font-game text-3xl py-6 rounded-2xl shadow-[0_8px_0_rgb(161,98,7)] hover:shadow-[0_4px_0_rgb(161,98,7)] hover:translate-y-1 transition-all uppercase"
                    >
                        {session.status === 'ended' ? 'RESTART GAME' : 'START GAME'}
                    </button>
                    {session.totalQuestions === 0 && <p className="text-red-400 font-bold mt-4">Add questions below first!</p>}
                </div>
            )}

            {isActive && session.question && (
                <div className="space-y-8 relative z-10">

                    {/* Question Display */}
                    <div className="bg-blue-900 border-4 border-blue-700 p-8 rounded-2xl text-center shadow-inner">
                        <p className="text-sm font-bold text-blue-300 tracking-widest uppercase mb-2">
                            Question {session.currentIndex + 1} of {session.totalQuestions}
                        </p>
                        <p className="font-game text-4xl text-white uppercase drop-shadow-md">
                            {session.question.text}
                        </p>
                    </div>

                    {/* The Feud Board */}
                    <div>
                        <h3 className="text-center font-game text-blue-400 tracking-widest text-xl mb-4">THE SURVEY SAYS</h3>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {session.question.options.map((opt, idx) => (
                                <li key={opt.id} className="flex bg-blue-800 rounded-xl overflow-hidden border-2 border-blue-600 shadow-lg">
                                    <div className="bg-blue-900 text-white font-game text-2xl flex items-center justify-center w-14 border-r-2 border-blue-700">
                                        {idx + 1}
                                    </div>
                                    <div className="flex-1 p-4 flex justify-between items-center bg-gradient-to-r from-blue-800 to-blue-700">
                                        <span className="font-game text-2xl text-white uppercase">{opt.text}</span>
                                        <span className="font-game text-2xl text-yellow-400 bg-blue-950 px-4 py-1 rounded-lg border border-blue-600">
                                            {opt.value}
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Controls */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t-2 border-blue-800">
                        <button
                            onClick={() => action('admin:next-question')}
                            disabled={isLast}
                            className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white font-game text-xl rounded-xl py-4 shadow-[0_6px_0_rgb(30,58,138)] hover:shadow-[0_3px_0_rgb(30,58,138)] hover:translate-y-1 transition-all"
                        >
                            NEXT QUESTION
                        </button>
                        <button
                            onClick={() => action('admin:end-quiz')}
                            className="bg-red-600 hover:bg-red-500 text-white font-game text-xl rounded-xl py-4 shadow-[0_6px_0_rgb(153,27,27)] hover:shadow-[0_3px_0_rgb(153,27,27)] hover:translate-y-1 transition-all"
                        >
                            END GAME
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}