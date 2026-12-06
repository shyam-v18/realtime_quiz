
import { useState, useEffect } from 'react';
import { useSocket } from '../context/SocketContext.jsx';
import { useSocketEvent } from '../socket/useSocketEvent.js';


export default function QuizControlPanel() {
    const { socket } = useSocket();

    const [session, setSession] = useState({
        title: 'Live Quiz',
        status: 'idle',
        currentIndex: -1,
        totalQuestions: 0,
        revealed: false,
        question: null
    });

    useSocketEvent('admin:session-state', (s) => setSession(s));

    // NEW: Request fresh state when the panel mounts
    useEffect(() => {
        if (socket) {
            socket.emit('admin:request-session-state');
        }
    }, [socket]);


    const action = (event) => {
        socket?.emit(event, {}, (ack) => {
            if (!ack?.ok) {
                alert(ack?.message || 'Action failed');
            }
        });
    };

    const isActive = session.status === 'active';

    const isIdleOrEnded =
        session.status === 'idle' || session.status === 'ended';

    const isLast =
        session.currentIndex >= session.totalQuestions - 1;

    return (
        <section className="bg-white rounded-2xl shadow p-6">

            {/* Header */}
            <header className="flex items-center justify-between mb-4">
                <div>
                    <h2 className="text-lg font-semibold text-slate-800">
                        Quiz Control
                    </h2>

                    <p className="text-xs text-slate-500">
                        "{session.title}"
                    </p>
                </div>

                <span
                    className={`px-2 py-1 rounded text-xs font-medium ${isActive
                        ? 'bg-green-100 text-green-700'
                        : session.status === 'ended'
                            ? 'bg-slate-100 text-slate-600'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}
                >
                    {session.status.toUpperCase()}
                </span>
            </header>

            {/* Start / Restart Quiz */}
            {isIdleOrEnded && (
                <button
                    onClick={() => action('admin:start-quiz')}
                    disabled={session.totalQuestions === 0}
                    className="w-full bg-green-600 hover:bg-green-700 disabled:bg-slate-300 text-white rounded-lg py-2 mb-3"
                >
                    {session.status === 'ended'
                        ? 'Restart Quiz'
                        : 'Start Quiz'}
                </button>
            )}

            {/* Active Quiz */}
            {isActive && session.question && (
                <div className="space-y-4">

                    {/* Question Progress */}
                    <p className="text-sm text-slate-500">
                        Question {session.currentIndex + 1} of{' '}
                        {session.totalQuestions}
                    </p>

                    {/* Question Text */}
                    <p className="font-medium text-slate-800">
                        {session.question.text}
                    </p>

                    {/* Options */}
                    <ul className="space-y-2">
                        {session.question.options.map((opt, idx) => (
                            <li
                                key={opt.id}
                                className="px-3 py-2 rounded-lg border border-slate-200 text-slate-700 flex justify-between"
                            >
                                <span>
                                    <span className="font-semibold mr-2">{idx + 1}.</span>
                                    {opt.text}
                                </span>
                                <span className="text-xs text-indigo-500 font-medium bg-indigo-50 px-2 py-1 rounded">
                                    {opt.value}
                                </span>
                            </li>
                        ))}
                    </ul>

                    {/* Quiz Actions */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
                        <button
                            onClick={() => action('admin:reveal-answer')}
                            disabled={session.revealed}
                            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-lg py-2 text-sm"
                        >
                            {session.revealed ? 'Values Revealed' : 'Reveal Answer'}
                        </button>
                        <button
                            onClick={() => action('admin:next-question')}
                            disabled={isLast}
                            className="bg-slate-800 hover:bg-slate-900 disabled:bg-slate-300 text-white rounded-lg py-2 text-sm"
                        >
                            Next Question
                        </button>
                        <button
                            onClick={() => action('admin:end-quiz')}
                            className="bg-red-600 hover:bg-red-700 text-white rounded-lg py-2 text-sm"
                        >
                            End Quiz
                        </button>
                    </div>
                </div>
            )}

            {/* No Current Question */}
            {isActive && !session.question && (
                <p className="text-sm text-slate-500">
                    No questions in the current quiz.
                </p>
            )}

            {/* Quiz Ended */}
            {session.status === 'ended' && (
                <p className="text-sm text-slate-500">
                    Quiz ended. Create / edit questions, then restart when ready.
                </p>
            )}

        </section>
    );
}
