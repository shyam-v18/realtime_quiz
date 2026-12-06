import { useState } from 'react';
import { useSocketEvent } from '../socket/useSocketEvent.js';

export default function ApprovedStudentsPanel() {
    const [list, setList] = useState([]);

    useSocketEvent('admin:approved-list', (l) => setList(l));
    useSocketEvent('admin:student-updated', (s) => {
        if (s.status === 'approved') {
            setList((prev) => {
                const idx = prev.findIndex((x) => x.uid === s.uid);
                if (idx === -1) return [...prev, s];
                const copy = [...prev];
                copy[idx] = { ...copy[idx], ...s };
                return copy;
            });
        } else {
            setList((prev) => prev.filter((x) => x.uid !== s.uid));
        }
    });

    return (
        <section className="bg-white rounded-2xl shadow p-6">
            <header className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold text-slate-800">Approved Students</h2>
                <span className="text-sm text-slate-500">{list.length}</span>
            </header>

            {list.length === 0 ? (
                <p className="text-sm text-slate-500">No students approved yet.</p>
            ) : (
                <ul className="flex flex-wrap gap-2">
                    {list.map((s) => (
                        <li
                            key={s.uid}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm ${s.connected
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                        >
                            <span
                                className={`w-1.5 h-1.5 rounded-full ${s.connected ? 'bg-green-500' : 'bg-slate-400'
                                    }`}
                            />
                            {s.username}
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}