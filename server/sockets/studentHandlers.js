import User from '../models/User.js';
import Question from '../models/Question.js';
import QuizSession from '../models/QuizSession.js';
import {
    ADMIN_ROOM,
    APPROVED_STUDENTS_ROOM
} from './quizRoom.js';
import { questionForQuiz } from '../utils/dto.js';

export async function registerStudentHandlers(io, socket) {
    const { uid } = socket.data.user;

    const student = await User.findByIdAndUpdate(
        uid,
        { connected: true },
        { new: true }
    ).lean();
    if (!student) return;

    if (student.status === 'approved') {
        socket.join(APPROVED_STUDENTS_ROOM);
        socket.emit('student:approved', mapStudent(student));
        io.to(ADMIN_ROOM).emit('admin:student-updated', mapStudent(student));

        // Catch up if a quiz is already running
        await syncQuizState(socket);
        return;
    }

    if (student.status === 'rejected') {
        socket.emit('student:rejected', mapStudent(student));
        return;
    }

    // pending → ask admins to approve
    io.to(ADMIN_ROOM).emit('student:join-request', mapStudent(student));

    // NEW: Student clicks an option to reveal its personal value
    socket.on('student:select-option', async ({ questionId, optionId }, ack) => {
        try {
            const question = await Question.findById(questionId).lean();
            if (!question) throw new Error('Question not found');

            const option = question.options.find(o => o.id === optionId);
            if (!option) throw new Error('Option not found');

            // Send the hidden value directly to the student's socket only
            socket.emit('student:option-value', {
                questionId,
                optionId,
                value: option.value
            });

            if (ack) ack({ ok: true });
        } catch (err) {
            if (ack) ack({ ok: false, message: err.message });
        }
    });
}

async function syncQuizState(socket) {
    try {
        const session = await QuizSession.getSingleton();
        if (session.status === 'idle') return;

        if (session.status === 'ended') {
            socket.emit('quiz:ended', {
                title: session.title,
                message: 'Quiz has ended'
            });
            return;
        }

        if (session.status === 'active') {
            const questions = await Question.find().sort({ createdAt: 1 }).lean();
            const q = questions[session.currentIndex];
            if (!q) return;

            socket.emit('quiz:question-update', {
                title: session.title,
                questionNumber: session.currentIndex + 1,
                totalQuestions: questions.length,
                question: questionForQuiz(q)
            });

            // NEW: If it was already revealed, catch them up
            if (session.revealed) {
                socket.emit('quiz:values-revealed', { options: q.options });
            }
        }

        // Only when already revealed: the answer

    } catch (err) {
        console.error('[syncQuizState]', err.message);
    }
}

function mapStudent(u) {
    return {
        uid: u._id.toString(),
        username: u.username,
        status: u.status,
        connected: u.connected
    };
}