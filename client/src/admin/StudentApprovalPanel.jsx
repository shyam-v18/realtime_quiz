import { useState } from 'react';
import { useSocket } from '../context/SocketContext.jsx';
import { useSocketEvent } from '../socket/useSocketEvent.js';

export default function StudentApprovalPanel() {
    const { socket } = useSocket();
    const [students, setStudents] = useState([]);

    // Initial snapshot from server on admin connect
    useSocketEvent('admin:pending-list', (list) => setStudents(list));

    // New pending student arrived (first connect or reconnect)
    useSocketEvent('student:join-request', (student) => {
        setStudents((prev) => upsert(prev, student));
    });

    // Any status change (approved / rejected / disconnected)
    useSocketEvent('admin:student-updated', (student) => {
        setStudents((prev) => {
            // Once approved or rejected, remove from the pending list
            if (student.status === 'approved' || student.status === 'rejected') {
                return prev.filter((s) => s.uid !== student.uid);
            }
            return upsert(prev, student);
        });
    });

    const accept = (uid) => {
        socket?.emit('admin:accept-student', { uid }, (ack) => {
            if (!ack?.ok) console.error('Accept failed:', ack?.message);
        });
    };
    const reject = (uid) => {
        socket?.emit('admin:reject-student', { uid }, (ack) => {
            if (!ack?.ok) console.error('Reject failed:', ack?.message);
        });
    };

    return (
        <section className="bg-white rounded-2xl shadow p-6">
            <header className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-slate-800">
                    Student Requests
                </h2>
                <span className="text-sm text-slate-500">
                    {students.length} pending
                </span>
            </header>

            {students.length === 0 ? (
                <p className="text-sm text-slate-500">No pending requests.</p>
            ) : (
                <ul className="divide-y divide-slate-100">
                    {students.map((s) => (
                        <li
                            key={s.uid}
                            className="flex items-center justify-between py-3 gap-3"
                        >
                            <div className="min-w-0">
                                <p className="font-medium text-slate-800 truncate">
                                    {s.username}
                                </p>
                                <p className="text-xs">
                                    <span
                                        className={`inline-block w-2 h-2 rounded-full mr-1 ${s.connected ? 'bg-green-500' : 'bg-slate-300'
                                            }`}
                                    />
                                    <span className="text-slate-500">
                                        {s.connected ? 'Online' : 'Offline'}
                                    </span>
                                </p>
                            </div>

                            <div className="flex gap-2 shrink-0">
                                <button
                                    onClick={() => accept(s.uid)}
                                    className="px-3 py-1.5 text-sm rounded-lg bg-green-600 hover:bg-green-700 text-white"
                                >
                                    Accept
                                </button>
                                <button
                                    onClick={() => reject(s.uid)}
                                    className="px-3 py-1.5 text-sm rounded-lg bg-red-600 hover:bg-red-700 text-white"
                                >
                                    Reject
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

function upsert(list, item) {
    const idx = list.findIndex((s) => s.uid === item.uid);
    if (idx === -1) return [...list, item];
    const copy = [...list];
    copy[idx] = { ...copy[idx], ...item };
    return copy;
}