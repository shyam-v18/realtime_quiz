import { useState } from 'react';
import { useSocketEvent } from '../socket/useSocketEvent.js';

export default function StudentsCountBar() {
    const [counts, setCounts] = useState({ approved: 0, totalApproved: 0 });

    useSocketEvent('admin:students-count', (c) => setCounts(c));

    return (
        <div className="grid grid-cols-2 gap-3">
            <StatCard
                label="Live students"
                value={counts.approved}
                hint="connected to quiz"
                color="green"
            />
            <StatCard
                label="Approved total"
                value={counts.totalApproved}
                hint="across all sessions"
                color="indigo"
            />
        </div>
    );
}

function StatCard({ label, value, hint, color }) {
    const bg = color === 'green' ? 'bg-green-50 text-green-700' : 'bg-indigo-50 text-indigo-700';
    return (
        <div className={`rounded-2xl p-4 ${bg}`}>
            <p className="text-xs opacity-70">{label}</p>
            <p className="text-3xl font-bold">{value}</p>
            <p className="text-xs opacity-70">{hint}</p>
        </div>
    );
}