import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';
import { useSocketEvent } from '../socket/useSocketEvent.js';

// SOUND EFFECTS
const playDing = () => {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
        osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + 0.5);
    } catch (e) { }
};

const playBuzzer = () => {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.5, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + 0.3);
    } catch (e) { }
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
        result: null,
        points: null,
        inputValue: '',
        strikes: 0
    });

    const resetQuestionState = (p) => ({
        ...state,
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
        if (status === 'correct') playDing();
        if (status === 'wrong') playBuzzer();
    });

    useSocketEvent('team:strike', ({ strikes }) => {
        setState((s) => ({ ...s, strikes }));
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
        return (
            <div className="min-h-screen flex items-center justify-center bg-blue-950 font-game">
                <h1 className="text-6xl text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.8)]">GAME OVER</h1>
            </div>
        );
    }

    if (state.status === 'idle' || !state.question) {
        return (
            <div className="min-h-screen flex items-center justify-center p-6 bg-blue-950 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900 to-blue-950">
                <div className="bg-blue-900/50 border-2 border-blue-700 rounded-3xl p-12 text-center space-y-6 shadow-[0_0_50px_rgba(30,64,175,0.5)]">
                    <div className="w-20 h-20 mx-auto rounded-full border-4 border-yellow-400 border-t-transparent animate-spin" />
                    <h1 className="text-3xl font-game text-white">Waiting for Host...</h1>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-blue-950 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900 to-blue-950 p-4 sm:p-6 flex flex-col items-center justify-center font-sans relative overflow-hidden">

            {/* Strike Tracker (Top Right) */}
            <div className="absolute top-6 right-6 bg-red-600 border-4 border-red-800 text-white font-game text-4xl px-8 py-3 rounded-2xl shadow-[0_0_30px_rgba(220,38,38,0.6)] flex items-center gap-4">
                <span className="text-lg opacity-80">STRIKES</span>
                {state.strikes}
            </div>

            <div className="max-w-4xl w-full bg-white rounded-2xl shadow-[0_0_80px_rgba(250,204,21,0.2)] border-8 border-yellow-500 p-8 sm:p-12 text-center relative z-10">

                <p className="text-sm font-bold text-blue-600 tracking-[0.3em] mb-4 uppercase">
                    Question {state.questionNumber} of {state.totalQuestions}
                </p>

                <h2 className="text-4xl sm:text-6xl font-game text-blue-950 mb-12 leading-tight uppercase drop-shadow-sm">
                    {state.question.text}
                </h2>

                {/* TEXT INPUT FORM */}
                {!state.result && (
                    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl mx-auto">
                        <input
                            type="text"
                            value={state.inputValue}
                            onChange={(e) => setState(s => ({ ...s, inputValue: e.target.value }))}
                            disabled={state.hasSubmitted}
                            placeholder="TYPE YOUR ANSWER..."
                            autoComplete="off"
                            className="w-full text-3xl font-game text-center border-4 border-blue-900 rounded-xl px-4 py-6 focus:border-yellow-400 focus:ring-4 focus:ring-yellow-200 transition-all disabled:bg-slate-100 disabled:text-slate-400 text-blue-900 placeholder-blue-300 shadow-inner uppercase"
                        />
                        <button
                            type="submit"
                            disabled={state.hasSubmitted || !state.inputValue.trim()}
                            className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-300 text-white font-game text-3xl tracking-widest rounded-xl py-6 shadow-[0_10px_0_rgb(30,58,138)] hover:shadow-[0_5px_0_rgb(30,58,138)] hover:translate-y-1 transition-all active:translate-y-2 active:shadow-none"
                        >
                            {state.hasSubmitted ? 'WAITING FOR HOST...' : 'LOCK IN ANSWER'}
                        </button>
                    </form>
                )}

                {/* CORRECT RESULT OVERLAY */}
                {state.result === 'correct' && (
                    <div className="animate-pop text-center p-8 bg-green-500 border-8 border-green-700 rounded-3xl shadow-[0_0_50px_rgba(34,197,94,0.6)]">
                        <div className="text-9xl mb-4 drop-shadow-lg">✅</div>
                        <h3 className="text-5xl font-game text-white tracking-widest drop-shadow-md">SURVEY SAYS!</h3>
                        <div className="mt-8 inline-block bg-white text-green-700 font-game text-5xl px-16 py-4 rounded-full shadow-inner border-4 border-green-800">
                            {state.points}
                        </div>
                    </div>
                )}

                {/* WRONG RESULT OVERLAY (Giant Red X) */}
                {state.result === 'wrong' && (
                    <div className="animate-pop fixed inset-0 z-50 flex items-center justify-center bg-red-600/90 backdrop-blur-sm">
                        <div className="text-[20rem] leading-none text-white drop-shadow-[0_0_100px_rgba(0,0,0,0.8)]">
                            ❌
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}