import Question from '../models/Question.js';
import Team from '../models/Team.js';
import { questionForQuiz } from '../utils/dto.js';

export function registerQuizControlHandlers(io, socket, teamId) {
    const room = `team:${teamId}`;

    const broadcastState = async () => {
        const team = await Team.findById(teamId).lean();
        const questions = await Question.find({ teamId }).sort({ createdAt: 1 }).lean();
        const q = team.currentQuestionIndex >= 0 && team.currentQuestionIndex < questions.length ? questions[team.currentQuestionIndex] : null;

        // Send state to Admin Panel
        socket.emit('admin:session-state', {
            status: team.status,
            currentIndex: team.currentQuestionIndex,
            totalQuestions: questions.length,
            revealed: team.revealed,
            question: q ? questionForQuiz(q) : null
        });

        // Send state to Students (if active)
        if (team.status === 'active' && q) {
            io.to(room).emit('quiz:question-update', {
                questionNumber: team.currentQuestionIndex + 1,
                totalQuestions: questions.length,
                question: questionForQuiz(q)
            });
            if (team.revealed) {
                io.to(room).emit('quiz:values-revealed', { options: q.options });
            }
        } else if (team.status === 'ended') {
            io.to(room).emit('quiz:ended', { message: 'Quiz ended' });
        }
    };

    // Listen for the frontend requesting state
    socket.on('admin:get-session-state', async () => {
        await broadcastState();
    });

    socket.on('admin:start-quiz', async (_, ack) => {
        await Team.findByIdAndUpdate(teamId, { status: 'active', currentQuestionIndex: 0, revealed: false });
        await broadcastState();
        if (ack) ack({ ok: true });
    });

    socket.on('admin:reveal-answer', async (_, ack) => {
        await Team.findByIdAndUpdate(teamId, { revealed: true });
        await broadcastState();
        if (ack) ack({ ok: true });
    });

    socket.on('admin:next-question', async (_, ack) => {
        const team = await Team.findById(teamId);
        await Team.findByIdAndUpdate(teamId, { currentQuestionIndex: team.currentQuestionIndex + 1, revealed: false });
        await broadcastState();
        if (ack) ack({ ok: true });
    });

    socket.on('admin:end-quiz', async (_, ack) => {
        await Team.findByIdAndUpdate(teamId, { status: 'ended' });
        await broadcastState();
        if (ack) ack({ ok: true });
    });
}