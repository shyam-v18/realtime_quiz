import { useEffect, useState } from 'react';
import { useSocket } from '../context/SocketContext.jsx';

const makeEmptyOption = (i) => ({ id: `opt_${Date.now()}_${i}`, text: '', value: '' });
const EMPTY = { text: '', options: [makeEmptyOption(1), makeEmptyOption(2)] };

export default function QuestionForm({ teamId, editing, onCancelEdit }) {
    const { socket } = useSocket();
    const [form, setForm] = useState(EMPTY);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (editing) {
            setForm({ text: editing.text, options: editing.options });
            setError('');
        } else {
            setForm({ text: '', options: [makeEmptyOption(1), makeEmptyOption(2)] });
        }
    }, [editing]);

    const handleAddOption = () => {
        setForm({ ...form, options: [...form.options, makeEmptyOption(form.options.length + 1)] });
    };

    const handleRemoveOption = (id) => {
        if (form.options.length <= 2) {
            setError('At least 2 options are required');
            return;
        }
        setForm({ ...form, options: form.options.filter(o => o.id !== id) });
        setError('');
    };

    const updateOption = (id, field, val) => {
        setForm({
            ...form,
            options: form.options.map(o => o.id === id ? { ...o, [field]: val } : o)
        });
    };

    const onSubmit = (e) => {
        e.preventDefault();
        setError('');

        if (!form.text.trim()) return setError('Question text is required');
        const invalid = form.options.some(o => !o.text.trim() || !o.value.trim());
        if (invalid) return setError('All options must have both text and a value');

        const isEdit = Boolean(editing?.id);
        const event = isEdit ? 'admin:update-question' : 'admin:create-question';
        // CRITICAL: Send teamId to the server
        const payload = isEdit ? { id: editing.id, teamId, ...form } : { teamId, ...form };

        setSaving(true);
        socket?.emit(event, payload, (ack) => {
            setSaving(false);
            if (!ack?.ok) {
                setError(ack?.message || 'Save failed');
                return;
            }
            setForm({ text: '', options: [makeEmptyOption(1), makeEmptyOption(2)] });
            onCancelEdit?.();
        });
    };

    return (
        <section className="bg-white rounded-2xl shadow p-6">
            <header className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-slate-800">
                    {editing ? 'Edit Question' : 'Create Question'}
                </h2>
                {editing && (
                    <button onClick={onCancelEdit} className="text-sm text-slate-500 hover:underline">
                        Cancel edit
                    </button>
                )}
            </header>

            <form onSubmit={onSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Question</label>
                    <textarea
                        value={form.text}
                        onChange={(e) => setForm({ ...form, text: e.target.value })}
                        rows={2}
                        placeholder="e.g. Choose your preferred programming language"
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                </div>

                <div className="space-y-3">
                    <label className="block text-sm font-medium text-slate-700">Options & Values</label>
                    {form.options.map((opt, i) => (
                        <div key={opt.id} className="flex items-center gap-2">
                            <span className="w-6 h-6 flex items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                                {i + 1}
                            </span>
                            <input
                                type="text"
                                value={opt.text}
                                onChange={(e) => updateOption(opt.id, 'text', e.target.value)}
                                placeholder="Option text"
                                className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                            <input
                                type="text"
                                value={opt.value}
                                onChange={(e) => updateOption(opt.id, 'value', e.target.value)}
                                placeholder="Value (e.g. 10 pts)"
                                className="w-32 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                            <button
                                type="button"
                                onClick={() => handleRemoveOption(opt.id)}
                                className="text-red-500 hover:bg-red-50 p-2 rounded-lg"
                            >
                                ✕
                            </button>
                        </div>
                    ))}

                    <button
                        type="button"
                        onClick={handleAddOption}
                        className="text-sm text-indigo-600 font-medium hover:text-indigo-700"
                    >
                        + Add another option
                    </button>
                </div>

                {error && (
                    <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={saving}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white font-medium rounded-lg py-2 transition"
                >
                    {saving ? 'Saving…' : editing ? 'Update Question' : 'Add Question'}
                </button>
            </form>
        </section>
    );
}