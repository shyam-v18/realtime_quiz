import Question from '../models/Question.js';
import QuizSession from '../models/QuizSession.js';
import { ADMIN_ROOM, APPROVED_STUDENTS_ROOM } from './quizRoom.js';
import { questionForQuiz } from '../utils/dto.js';

export function registerQuizControlHandlers(io, socket) {
    (async () => {
        try {
            socket.emit('admin:session-state', await buildAdminState());
        } catch (err) {
            console.error('[admin:session-state]', err.message);
        }
    })();

    // Request fresh state
    socket.on('admin:request-session-state', async () => {
        try {
            socket.emit('admin:session-state', await buildAdminState());
        } catch (err) {
            console.error('[admin:request-session-state]', err.message);
        }
    });

    // START
    socket.on('admin:start-quiz', async (_payload, ack) => {
        try {
            const session = await QuizSession.getSingleton();
            if (session.status === 'active') throw new Error('Quiz is already active');

            const questions = await Question.find().sort({ createdAt: 1 }).lean();
            if (questions.length === 0) throw new Error('No questions to start the quiz');

            session.status = 'active';
            session.currentIndex = 0;
            session.revealed = false;
            session.totalQuestions = questions.length;
            session.startedAt = new Date();
            session.endedAt = null;
            await session.save();

            const q = questions[0];

            io.to(ADMIN_ROOM).emit('admin:session-state', {
                title: session.title,
                status: 'active',
                currentIndex: 0,
                totalQuestions: questions.length,
                revealed: false,
                question: questionForQuiz(q)
            });

            io.to(APPROVED_STUDENTS_ROOM).emit('quiz:question-update', {
                title: session.title,
                questionNumber: 1,
                totalQuestions: questions.length,
                question: questionForQuiz(q) // No values!
            });

            if (ack) ack({ ok: true });
        } catch (err) {
            if (ack) ack({ ok: false, message: err.message });
        }
    });

    // REVEAL ANSWERS (VALUES)
    socket.on('admin:reveal-answer', async (_payload, ack) => {
        try {
            const session = await QuizSession.getSingleton();
            if (session.status !== 'active') throw new Error('Quiz is not active');
            if (session.revealed) throw new Error('Values already revealed');

            const questions = await Question.find().sort({ createdAt: 1 }).lean();
            const q = questions[session.currentIndex];
            if (!q) throw new Error('No current question');

            session.revealed = true;
            await session.save();

            // Update Admin UI
            io.to(ADMIN_ROOM).emit('admin:session-state', {
                title: session.title,
                status: 'active',
                currentIndex: session.currentIndex,
                totalQuestions: questions.length,
                revealed: true,
                question: questionForQuiz(q)
            });

            // Send the values to all students
            io.to(APPROVED_STUDENTS_ROOM).emit('quiz:values-revealed', {
                options: q.options // This contains the values!
            });

            if (ack) ack({ ok: true });
        } catch (err) {
            if (ack) ack({ ok: false, message: err.message });
        }
    });

    // NEXT
    socket.on('admin:next-question', async (_payload, ack) => {
        try {
            const session = await QuizSession.getSingleton();
            if (session.status !== 'active') throw new Error('Quiz is not active');

            const questions = await Question.find().sort({ createdAt: 1 }).lean();
            const nextIdx = session.currentIndex + 1;
            if (nextIdx >= questions.length) throw new Error('Already on the last question');

            const q = questions[nextIdx];
            session.currentIndex = nextIdx;
            session.revealed = false; // Reset for next question
            await session.save();

            io.to(ADMIN_ROOM).emit('admin:session-state', {
                title: session.title,
                status: 'active',
                currentIndex: nextIdx,
                totalQuestions: questions.length,
                revealed: false,
                question: questionForQuiz(q)
            });

            io.to(APPROVED_STUDENTS_ROOM).emit('quiz:next-question', {
                title: session.title,
                questionNumber: nextIdx + 1,
                totalQuestions: questions.length,
                question: questionForQuiz(q)
            });

            if (ack) ack({ ok: true });
        } catch (err) {
            if (ack) ack({ ok: false, message: err.message });
        }
    });

    // END
    socket.on('admin:end-quiz', async (_payload, ack) => {
        try {
            const session = await QuizSession.getSingleton();
            if (session.status !== 'active') throw new Error('Quiz is not active');

            session.status = 'ended';
            session.endedAt = new Date();
            await session.save();

            io.to(ADMIN_ROOM).emit('admin:session-state', await buildAdminState());
            io.to(APPROVED_STUDENTS_ROOM).emit('quiz:ended', {
                title: session.title,
                message: 'Quiz ended by admin'
            });

            if (ack) ack({ ok: true });
        } catch (err) {
            if (ack) ack({ ok: false, message: err.message });
        }
    });
}

export async function buildAdminState() {
    const [session, questions] = await Promise.all([
        QuizSession.getSingleton(),
        Question.find().sort({ createdAt: 1 }).lean()
    ]);
    const idx = session.currentIndex;
    const current = idx >= 0 && idx < questions.length ? questions[idx] : null;
    return {
        title: session.title,
        status: session.status,
        currentIndex: idx,
        totalQuestions: questions.length,
        revealed: session.revealed,
        question: current ? questionForQuiz(current) : null
    };
}