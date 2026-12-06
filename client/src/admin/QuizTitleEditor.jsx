import { useEffect, useState } from 'react';
import { useSocket } from '../context/SocketContext.jsx';
import { useSocketEvent } from '../socket/useSocketEvent.js';

export default function QuizTitleEditor() {
    const { socket } = useSocket();
    const [title, setTitle] = useState('Live Quiz');
    const [saving, setSaving] = useState(false);

    useSocketEvent('admin:quiz-title', ({ title }) => setTitle(title));

    const save = () => {
        const value = title.trim();
        if (value.length < 1 || value.length > 80) {
            alert('Title must be 1–80 characters');
            return;
        }
        setSaving(true);
        socket?.emit('admin:set-quiz-title', { title: value }, (ack) => {
            setSaving(false);
            if (!ack?.ok) alert(ack?.message || 'Failed to save title');
        });
    };

    return (
        <section className="bg-white rounded-2xl shadow p-6">
            <header className="mb-3">
                <h2 className="text-lg font-semibold text-slate-800">Quiz Title</h2>
                <p className="text-xs text-slate-500">Shown to students during the quiz.</p>
            </header>
            <div className="flex gap-2">
                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={80}
                    className="flex-1 border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                    onClick={save}
                    disabled={saving}
                    className="px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white rounded-lg"
                >
                    {saving ? 'Saving…' : 'Save'}
                </button>
            </div>
        </section>
    );
}