import { Link } from 'react-router-dom';

export default function UnauthorizedPage() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-4">
            <h1 className="text-3xl font-bold text-slate-800">403 — Forbidden</h1>
            <p className="text-slate-600">You don't have access to this page.</p>
            <Link to="/login" className="text-indigo-600 hover:underline">Back to login</Link>
        </div>
    );
}