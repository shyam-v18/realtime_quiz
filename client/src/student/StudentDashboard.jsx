import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';
import { useSocketEvent } from '../socket/useSocketEvent.js';

function ConnectionDot({ connected }) {
    return (
        <span className="flex items-center gap-1.5 text-xs">
            <span className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-red-400'}`} />
            <span className="text-slate-500">{connected ? 'Live' : 'Offline'}</span>
        </span>
    );
}

export default function StudentDashboard() {
    const { user, logout } = useAuth();
    const { connected } = useSocket();

    const [state, setState] = useState({
        title: 'Live Quiz',
        status: 'idle',
        questionNumber: 0,
        totalQuestions: 0,
        question: null,
        isRevealed: false,
        selectedOptionId: null, // Tracks what the student clicked
        revealedOptions: []     // Holds the options WITH values
    });

    const resetQuestionState = (p) => ({
        title: p.title || 'Live Quiz',
        status: 'active',
        questionNumber: p.questionNumber,
        totalQuestions: p.totalQuestions,
        question: p.question,
        isRevealed: false,
        selectedOptionId: null,
        revealedOptions: []
    });

    useSocketEvent('quiz:question-update', (p) => setState(resetQuestionState(p)));
    useSocketEvent('quiz:next-question', (p) => setState(resetQuestionState(p)));

    useSocketEvent('quiz:values-revealed', ({ options }) => {
        setState((s) => ({ ...s, isRevealed: true, revealedOptions: options }));
    });

    useSocketEvent('quiz:title-update', ({ title }) =>
        setState((s) => ({ ...s, title }))
    );

    useSocketEvent('quiz:ended', (p) =>
        setState((s) => ({ ...s, status: 'ended', title: p.title || s.title }))
    );

    const handleOptionClick = (optId) => {
        // Can only select if not revealed yet
        if (state.isRevealed) return;
        setState((s) => ({ ...s, selectedOptionId: optId }));
    };

    // ---- Ended ----
    if (state.status === 'ended') {
        return (
            <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
                <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full text-center space-y-4">
                    <div className="text-5xl">🏁</div>
                    <h1 className="text-xl font-semibold text-slate-800">Quiz Ended</h1>
                    <p className="text-sm text-slate-500">“{state.title}” has finished.</p>
                    <ConnectionDot connected={connected} />
                    <button onClick={logout} className="w-full bg-slate-800 hover:bg-slate-900 text-white rounded-lg py-2 text-sm">Logout</button>
                </div>
            </div>
        );
    }

    // ---- Idle ----
    if (state.status === 'idle' || !state.question) {
        return (
            <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
                <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full text-center space-y-4">
                    <div className="w-14 h-14 mx-auto rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin" />
                    <h1 className="text-xl font-semibold text-slate-800">Waiting for quiz to start…</h1>
                    <ConnectionDot connected={connected} />
                    <button onClick={logout} className="text-sm text-red-600 hover:underline">Logout</button>
                </div>
            </div>
        );
    }

    // ---- Active Quiz ----
    return (
        <div className="min-h-screen bg-slate-50 p-4 sm:p-6">
            <div className="max-w-2xl mx-auto space-y-4">
                <header className="flex justify-between items-center">
                    <div>
                        <h1 className="text-xl font-bold text-slate-800">{state.title}</h1>
                        <p className="text-xs text-slate-500">{user?.username}</p>
                    </div>
                    <ConnectionDot connected={connected} />
                </header>

                <div className="bg-white rounded-2xl shadow p-5 sm:p-6">
                    <div className="flex items-center justify-between mb-4">
                        <p className="text-xs text-slate-500 font-medium tracking-wide">
                            QUESTION {state.questionNumber} OF {state.totalQuestions}
                        </p>
                        {state.isRevealed ? (
                            <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded">REVEALED</span>
                        ) : (
                            <span className="text-xs font-bold text-yellow-600 bg-yellow-50 px-2 py-1 rounded">SELECT AN OPTION</span>
                        )}
                    </div>

                    <h2 className="text-lg font-semibold text-slate-800 mb-6">
                        {state.question.text}
                    </h2>

                    <ul className="space-y-3">
                        {state.question.options.map((opt, idx) => {
                            const isSelected = state.selectedOptionId === opt.id;

                            // If revealed, find this option in the revealedOptions array to get its value
                            const revealedOpt = state.isRevealed
                                ? state.revealedOptions.find(o => o.id === opt.id)
                                : null;

                            return (
                                <li key={opt.id}>
                                    <button
                                        onClick={() => handleOptionClick(opt.id)}
                                        disabled={state.isRevealed}
                                        className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all duration-300 flex items-center justify-between ${isSelected && !state.isRevealed
                                                ? 'bg-indigo-50 border-indigo-500 shadow-sm'
                                                : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                                            } ${state.isRevealed ? 'opacity-80' : ''}`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold ${isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                                                }`}>
                                                {isSelected ? '✓' : idx + 1}
                                            </span>
                                            <span className={isSelected ? 'text-indigo-900 font-medium' : 'text-slate-700'}>
                                                {opt.text}
                                            </span>
                                        </div>

                                        {/* Show values ONLY after reveal */}
                                        {state.isRevealed && revealedOpt && (
                                            <span className="animate-pop bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                                                {revealedOpt.value}
                                            </span>
                                        )}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>
        </div>
    );
}