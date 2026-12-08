import { useState } from 'react';
import { useSocket } from '../context/SocketContext.jsx';
import { useSocketEvent } from '../socket/useSocketEvent.js';

export default function QuestionList({ onEdit }) {
    const { socket } = useSocket();
    const [questions, setQuestions] = useState([]);

    useSocketEvent('admin:questions-list', (list) => setQuestions(list));

    const remove = (id) => {
        if (!window.confirm('Delete this question?')) return;
        // ADD teamId here
        socket?.emit('admin:delete-question', { id, teamId }, (ack) => {
            if (!ack?.ok) window.alert(ack?.message || 'Delete failed');
        });
    };

    return (
        <section className="bg-white rounded-2xl shadow p-6">
            <header className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-slate-800">Questions</h2>
                <span className="text-sm text-slate-500">{questions.length} total</span>
            </header>

            {questions.length === 0 ? (
                <p className="text-sm text-slate-500">No questions yet. Add your first one above.</p>
            ) : (
                <ul className="divide-y divide-slate-100">
                    {questions.map((q, i) => (
                        <li key={q.id} className="py-4">
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs text-slate-400 mb-1">Q{i + 1}</p>
                                    <p className="font-medium text-slate-800 [overflow-wrap :break-words]">{q.text}</p>

                                    <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-sm">
                                        {q.options.map((opt, idx) => (
                                            <li key={opt.id} className="text-slate-600">
                                                <span className="font-semibold">{idx + 1}.</span>{' '}
                                                {opt.text} <span className="text-xs text-indigo-500">({opt.value})</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="flex flex-col gap-1 shrink-0">
                                    <button onClick={() => onEdit(q)} className="text-xs px-3 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700">Edit</button>
                                    <button onClick={() => remove(q.id)} className="text-xs px-3 py-1 rounded-md bg-red-50 hover:bg-red-100 text-red-600">Delete</button>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}