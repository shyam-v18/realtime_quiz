import User from '../models/User.js';
import Question from '../models/Question.js';
import QuizSession from '../models/QuizSession.js';
import {
    ADMIN_ROOM,
    APPROVED_STUDENTS_ROOM,
    studentRoom,
    countApprovedStudents
} from './quizRoom.js';
import { questionForAdminCRUD } from '../utils/dto.js';
import { registerQuizControlHandlers, buildAdminState } from './quizControlHandlers.js';

export function registerAdminHandlers(io, socket) {
    // ============================================================
    // Snapshots on admin connect
    // ============================================================
    (async () => {
        try {
            const pending = await User.find({ role: 'student', status: 'pending' })
                .select('username status connected createdAt')
                .lean();
            socket.emit('admin:pending-list', pending.map(mapStudent));
        } catch (err) {
            console.error('[admin:pending-list]', err.message);
        }
    })();

    (async () => {
        try {
            const approved = await User.find({ role: 'student', status: 'approved' })
                .select('username status connected createdAt')
                .lean();
            socket.emit('admin:approved-list', approved.map(mapStudent));
        } catch (err) {
            console.error('[admin:approved-list]', err.message);
        }
    })();

    (async () => {
        try {
            const questions = await Question.find().sort({ createdAt: 1 }).lean();
            socket.emit('admin:questions-list', questions.map(questionForAdminCRUD));
        } catch (err) {
            console.error('[admin:questions-list]', err.message);
        }
    })();

    (async () => {
        try {
            const session = await QuizSession.getSingleton();
            socket.emit('admin:quiz-title', { title: session.title });
        } catch (err) {
            console.error('[admin:quiz-title]', err.message);
        }
    })();

    (async () => {
        try {
            socket.emit('admin:students-count', {
                approved: await countApprovedStudents(io),
                totalApproved: await User.countDocuments({ role: 'student', status: 'approved' })
            });
        } catch (err) {
            console.error('[admin:students-count]', err.message);
        }
    })();

    // ============================================================
    // Student approval (Topic 3 — unchanged, but now also pushes
    // the approved list + count so the dashboard stays accurate)
    // ============================================================
    socket.on('admin:accept-student', async (payload, ack) => {
        try {
            const { uid } = payload || {};
            if (!uid) throw new Error('Missing student uid');

            const student = await User.findOneAndUpdate(
                { _id: uid, role: 'student' },
                { status: 'rejected' },
                { returnDocument: 'after' } // <-- Changed from { new: true }
            ).lean();
            if (!student) throw new Error('Student not found');

            const sockets = await io.in(studentRoom(uid)).fetchSockets();
            sockets.forEach((s) => s.join(APPROVED_STUDENTS_ROOM));

            io.to(studentRoom(uid)).emit('student:approved', mapStudent(student));
            io.to(ADMIN_ROOM).emit('admin:student-updated', mapStudent(student));

            // NEW: keep approved list & count in sync
            await broadcastApprovedList(io);
            await broadcastCounts(io);

            if (ack) ack({ ok: true });
        } catch (err) {
            if (ack) ack({ ok: false, message: err.message });
        }
    });

    socket.on('admin:reject-student', async (payload, ack) => {
        try {
            const { uid } = payload || {};
            if (!uid) throw new Error('Missing student uid');

            const student = await User.findOneAndUpdate(
                { _id: uid, role: 'student' },
                { status: 'rejected' },
                { new: true }
            ).lean();
            if (!student) throw new Error('Student not found');

            const sockets = await io.in(studentRoom(uid)).fetchSockets();
            for (const s of sockets) {
                s.leave(APPROVED_STUDENTS_ROOM);
                s.emit('student:rejected', mapStudent(student));
            }
            io.to(ADMIN_ROOM).emit('admin:student-updated', mapStudent(student));

            await broadcastApprovedList(io);
            await broadcastCounts(io);

            if (ack) ack({ ok: true });
        } catch (err) {
            if (ack) ack({ ok: false, message: err.message });
        }
    });

    // ============================================================
    // Question CRUD (Topic 4 — unchanged)
    // ============================================================
    socket.on('admin:create-question', async (payload, ack) => {
        try {
            await ensureQuizNotActive();
            const { data, error } = validateQuestionPayload(payload);
            if (error) throw new Error(error);

            const q = await Question.create(data);
            await broadcastQuestions(io);
            if (ack) ack({ ok: true, question: questionForAdminCRUD(q) });
        } catch (err) {
            if (ack) ack({ ok: false, message: err.message });
        }
    });

    socket.on('admin:update-question', async (payload, ack) => {
        try {
            await ensureQuizNotActive();
            const { id, ...rest } = payload || {};
            if (!id) throw new Error('Missing question id');

            const { data, error } = validateQuestionPayload(rest);
            if (error) throw new Error(error);

            const q = await Question.findByIdAndUpdate(id, data, { new: true }).lean();
            if (!q) throw new Error('Question not found');

            await broadcastQuestions(io);
            if (ack) ack({ ok: true, question: questionForAdminCRUD(q) });
        } catch (err) {
            if (ack) ack({ ok: false, message: err.message });
        }
    });

    socket.on('admin:delete-question', async (payload, ack) => {
        try {
            await ensureQuizNotActive();
            const { id } = payload || {};
            if (!id) throw new Error('Missing question id');

            const q = await Question.findByIdAndDelete(id);
            if (!q) throw new Error('Question not found');

            await broadcastQuestions(io);
            if (ack) ack({ ok: true });
        } catch (err) {
            if (ack) ack({ ok: false, message: err.message });
        }
    });

    // ============================================================
    // Quiz title (NEW in Topic 6)
    // ============================================================
    socket.on('admin:set-quiz-title', async (payload, ack) => {
        try {
            const raw = String(payload?.title ?? '').trim();
            if (raw.length < 1 || raw.length > 80) {
                throw new Error('Title must be 1–80 characters');
            }

            const session = await QuizSession.getSingleton();
            session.title = raw;
            await session.save();

            // Admins + students both see the new title instantly
            io.to(ADMIN_ROOM).emit('admin:quiz-title', { title: session.title });
            if (session.status === 'active') {
                io.to(APPROVED_STUDENTS_ROOM).emit('quiz:title-update', {
                    title: session.title
                });
            }

            if (ack) ack({ ok: true, title: session.title });
        } catch (err) {
            if (ack) ack({ ok: false, message: err.message });
        }
    });

    // ============================================================
    // Quiz control (Topic 5) — registers admin:start-quiz etc.
    // ============================================================
    registerQuizControlHandlers(io, socket);
}

// ---------- helpers ----------
async function ensureQuizNotActive() {
    const session = await QuizSession.getSingleton();
    if (session.status === 'active') {
        throw new Error('Cannot modify questions while quiz is active. End the quiz first.');
    }
}
async function broadcastQuestions(io) {
    const questions = await Question.find().sort({ createdAt: 1 }).lean();

    // 1. Update the question list UI
    io.to(ADMIN_ROOM).emit('admin:questions-list', questions.map(questionForAdminCRUD));

    // 2. NEW: Update the Quiz Control panel so the Start button enables
    const state = await buildAdminState();
    io.to(ADMIN_ROOM).emit('admin:session-state', state);
}

async function broadcastApprovedList(io) {
    const approved = await User.find({ role: 'student', status: 'approved' })
        .select('username status connected createdAt')
        .lean();
    io.to(ADMIN_ROOM).emit('admin:approved-list', approved.map(mapStudent));
}

async function broadcastCounts(io) {
    const [live, total] = await Promise.all([
        countApprovedStudents(io),
        User.countDocuments({ role: 'student', status: 'approved' })
    ]);
    io.to(ADMIN_ROOM).emit('admin:students-count', {
        approved: live,
        totalApproved: total
    });
}

function validateQuestionPayload(p) {
    const d = p || {};
    const text = String(d.text ?? '').trim();

    if (text.length < 3) return { error: 'Question text is too short' };

    if (!Array.isArray(d.options) || d.options.length < 2) {
        return { error: 'At least 2 options are required' };
    }

    const validatedOptions = [];
    for (const opt of d.options) {
        const optText = String(opt.text ?? '').trim();
        const optValue = String(opt.value ?? '').trim();
        // Keep the existing ID or generate a new one if missing
        const optId = String(opt.id ?? '').trim() || `opt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

        if (!optText) return { error: 'Option text cannot be empty' };
        if (!optValue) return { error: 'Option value cannot be empty' };

        validatedOptions.push({ id: optId, text: optText, value: optValue });
    }

    return {
        data: {
            text,
            options: validatedOptions
        }
    };
}

function mapStudent(u) {
    return {
        uid: u._id.toString(),
        username: u.username,
        status: u.status,
        connected: u.connected
    };
}