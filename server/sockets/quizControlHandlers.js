import Question from '../models/Question.js';
import Team from '../models/Team.js';
import Submission from '../models/Submission.js';
import { questionForQuiz } from '../utils/dto.js';

export function registerQuizControlHandlers(io, socket, teamId) {
    const room = `team:${teamId}`;

    const broadcastState = async () => {
        const team = await Team.findById(teamId).lean();
        const questions = await Question.find({ teamId }).sort({ createdAt: 1 }).lean();
        const q = team.currentQuestionIndex >= 0 && team.currentQuestionIndex < questions.length ? questions[team.currentQuestionIndex] : null;

        socket.emit('admin:session-state', {
            status: team.status,
            currentIndex: team.currentQuestionIndex,
            totalQuestions: questions.length,
            question: q ? questionForQuiz(q) : null
        });

        if (team.status === 'active' && q) {
            io.to(room).emit('quiz:question-update', {
                questionNumber: team.currentQuestionIndex + 1,
                totalQuestions: questions.length,
                question: questionForQuiz(q)
            });
        } else if (team.status === 'ended') {
            io.to(room).emit('quiz:ended', { message: 'Quiz ended' });
        }
    };

    socket.on('admin:get-session-state', async () => {
        await broadcastState();
    });

    socket.on('admin:start-quiz', async (_, ack) => {
        await Submission.deleteMany({ teamId });
        await Team.findByIdAndUpdate(teamId, { status: 'active', currentQuestionIndex: 0 });
        await broadcastState();
        if (ack) ack({ ok: true });
    });

    // ADMIN EVALUATES A STUDENT (Auto-matches value from options)
    socket.on('admin:evaluate-submission', async ({ submissionId, status }, ack) => {
        try {
            const sub = await Submission.findById(submissionId);
            if (!sub) throw new Error('Submission not found');

            const question = await Question.findById(sub.questionId);

            let points = null;

            // If the admin marks it as correct, automatically find the matching option's value
            if (status === 'correct' && question) {
                const cleanText = sub.submittedText.trim().toLowerCase();
                const matchedOption = question.options.find(o => o.text.trim().toLowerCase() === cleanText);

                if (matchedOption) {
                    points = matchedOption.value; // Automatically gets the value (e.g. "10 points")
                } else {
                    points = "Correct!"; // Fallback if admin marks correct but text doesn't exactly match an option
                }
            }

            sub.status = status;
            sub.points = points;
            await sub.save();

            // Send the result directly to that specific student
            io.to(`user:${sub.studentId}`).emit('student:evaluation-result', {
                status: sub.status,
                points: sub.points
            });

            // Tell admin to update the UI
            socket.emit('admin:submission-updated', sub);

            if (ack) ack({ ok: true });
        } catch (err) {
            if (ack) ack({ ok: false, message: err.message });
        }
    });

    socket.on('admin:next-question', async (_, ack) => {
        const team = await Team.findById(teamId);
        await Team.findByIdAndUpdate(teamId, { currentQuestionIndex: team.currentQuestionIndex + 1 });
        await broadcastState();
        if (ack) ack({ ok: true });
    });

    socket.on('admin:end-quiz', async (_, ack) => {
        await Team.findByIdAndUpdate(teamId, { status: 'ended' });
        await broadcastState();
        if (ack) ack({ ok: true });
    });
}