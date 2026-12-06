import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';
import StudentApprovalPanel from './StudentApprovalPanel.jsx';
import ApprovedStudentsPanel from './ApprovedStudentsPanel.jsx';
import StudentsCountBar from './StudentsCountBar.jsx';
import QuizTitleEditor from './QuizTitleEditor.jsx';
import QuizControlPanel from './QuizControlPanel.jsx';
import QuestionForm from './QuestionForm.jsx';
import QuestionList from './QuestionList.jsx';

export default function AdminDashboard() {
    const { user, logout } = useAuth();
    const { connected } = useSocket();
    const [editing, setEditing] = useState(null);

    return (
        <div className="min-h-screen bg-slate-50">
            <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
                <header className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">Admin Dashboard</h1>
                        <p className="text-sm text-slate-500">
                            Signed in as <strong>{user?.username}</strong>
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-xs flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-red-400'}`} />
                            <span className="text-slate-500">{connected ? 'Connected' : 'Offline'}</span>
                        </span>
                        <button onClick={logout} className="text-sm text-red-600 hover:underline">
                            Logout
                        </button>
                    </div>
                </header>

                <StudentsCountBar />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                    <StudentApprovalPanel />
                    <ApprovedStudentsPanel />
                </div>

                <QuizTitleEditor />
                <QuizControlPanel />

                <QuestionForm editing={editing} onCancelEdit={() => setEditing(null)} />
                <QuestionList onEdit={(q) => setEditing(q)} />
            </div>
        </div>
    );
}