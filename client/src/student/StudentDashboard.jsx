import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';
import { useSocketEvent } from '../socket/useSocketEvent.js';

// Function to play a synthesized buzzer sound
const playErrorSound = () => {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.5, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
    } catch (e) { console.log('Audio error', e); }
};

export default function StudentDashboard() {
    const { user, logout } = useAuth();
    const { socket } = useSocket();

    const [state, setState] = useState({
        status: 'idle',
        questionNumber: 0,
        totalQuestions: 0,
        question: null,
        hasSubmitted: false,
        result: null, // 'correct' | 'wrong'
        points: null,
        inputValue: ''
    });

    const resetQuestionState = (p) => ({
        status: 'active',
        questionNumber: p.questionNumber,
        totalQuestions: p.totalQuestions,
        question: p.question,
        hasSubmitted: false,
        result: null,
        points: null,
        inputValue: ''
    });

    useSocketEvent('quiz:question-update', (p) => setState(resetQuestionState(p)));
    useSocketEvent('quiz:next-question', (p) => setState(resetQuestionState(p)));

    useSocketEvent('student:evaluation-result', ({ status, points }) => {
        setState((s) => ({ ...s, result: status, points }));
        if (status === 'wrong') playErrorSound();
    });

    useSocketEvent('quiz:ended', () => setState((s) => ({ ...s, status: 'ended' })));

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!state.inputValue.trim() || state.hasSubmitted) return;

        socket?.emit('student:submit-answer', { text: state.inputValue }, (ack) => {
            if (ack?.ok) setState((s) => ({ ...s, hasSubmitted: true }));
            else alert(ack?.message || 'Failed to submit');
        });
    };

    if (state.status === 'ended') {
        return <div className="min-h-screen flex items-center justify-center bg-slate-50 text-2xl font-bold">Quiz Ended</div>;
    }

    if (state.status === 'idle' || !state.question) {
        return (
            <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
                <div className="bg-white rounded-2xl shadow-lg p-8 text-center space-y-4">
                    <div className="w-14 h-14 mx-auto rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin" />
                    <h1 className="text-xl font-semibold text-slate-800">Waiting for Admin...</h1>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-4 sm:p-6 flex items-center justify-center">
            <div className="max-w-2xl w-full bg-white rounded-3xl shadow-xl p-8 sm:p-10">

                <p className="text-xs font-bold text-indigo-500 tracking-wider mb-4 uppercase text-center">
                    Question {state.questionNumber} of {state.totalQuestions}
                </p>

                <h2 className="text-3xl font-extrabold text-slate-800 mb-8 text-center leading-tight">
                    {state.question.text}
                </h2>

                {/* TEXT INPUT FORM */}
                {!state.result && (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <input
                            type="text"
                            value={state.inputValue}
                            onChange={(e) => setState(s => ({ ...s, inputValue: e.target.value }))}
                            disabled={state.hasSubmitted}
                            placeholder="Type your answer here..."
                            className="w-full text-xl text-center border-2 border-slate-300 rounded-xl px-4 py-4 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all disabled:bg-slate-100"
                        />
                        <button
                            type="submit"
                            disabled={state.hasSubmitted || !state.inputValue.trim()}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-lg font-bold rounded-xl py-4 shadow-lg transition-all"
                        >
                            {state.hasSubmitted ? 'Waiting for Admin to check...' : 'Submit Answer'}
                        </button>
                    </form>
                )}

                {/* CORRECT RESULT */}
                {state.result === 'correct' && (
                    <div className="animate-pop text-center p-8 bg-green-50 border-4 border-green-500 rounded-3xl shadow-xl shadow-green-100">
                        <div className="text-8xl mb-4">✅</div>
                        <h3 className="text-3xl font-black text-green-700">CORRECT!</h3>
                        <div className="mt-6 inline-block bg-green-600 text-white text-2xl font-bold px-10 py-3 rounded-full shadow-lg">
                            {state.points} Points
                        </div>
                    </div>
                )}

                {/* WRONG RESULT */}
                {state.result === 'wrong' && (
                    <div className="animate-pop text-center p-8 bg-red-50 border-4 border-red-500 rounded-3xl shadow-xl shadow-red-100">
                        <div className="text-8xl mb-4">❌</div>
                        <h3 className="text-3xl font-black text-red-700">WRONG</h3>
                        <p className="text-slate-500 font-medium mt-2">The admin marked your answer as incorrect.</p>
                    </div>
                )}

            </div>
        </div>
    );
}