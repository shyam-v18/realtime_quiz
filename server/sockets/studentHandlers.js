import User from '../models/User.js';
import Team from '../models/Team.js';
import Question from '../models/Question.js';
import Submission from '../models/Submission.js';
import { questionForQuiz } from '../utils/dto.js';

export async function registerStudentHandlers(io, socket) {
    const { uid, teamId } = socket.data.user;
    await User.findByIdAndUpdate(uid, { connected: true });

    const student = await User.findById(uid).lean();
    const team = await Team.findById(teamId).lean();

    if (!team) return;

    if (student.status === 'approved') {
        if (team.status === 'ended') {
            socket.emit('quiz:ended', { message: 'Quiz has ended' });
            return;
        }
        if (team.status === 'active') {
            const questions = await Question.find({ teamId }).sort({ createdAt: 1 }).lean();
            const q = questions[team.currentQuestionIndex];
            if (q) {
                socket.emit('quiz:question-update', {
                    questionNumber: team.currentQuestionIndex + 1,
                    totalQuestions: questions.length,
                    question: questionForQuiz(q)
                });
            }
        }
    } else {
        io.to(`team:${teamId}`).emit('student:join-request', {
            _id: student._id.toString(),
            username: student.username,
            status: student.status
        });
    }

    // Handle Student Text Submission
    socket.on('student:submit-answer', async ({ text }, ack) => {
        try {
            const currentTeam = await Team.findById(teamId);
            if (currentTeam.status !== 'active') throw new Error('Quiz is not active');

            const questions = await Question.find({ teamId }).sort({ createdAt: 1 }).lean();
            const q = questions[currentTeam.currentQuestionIndex];
            if (!q) throw new Error('No active question');

            const existing = await Submission.findOne({ teamId, questionId: q._id, studentId: uid });
            if (existing) throw new Error('Already submitted');

            const newSub = await Submission.create({
                teamId,
                questionId: q._id,
                studentId: uid,
                studentName: student.username,
                submittedText: text,
                status: 'pending'
            });

            // Alert the admin in real-time
            io.to(`team:${teamId}`).emit('admin:new-submission', newSub);

            if (ack) ack({ ok: true });
        } catch (err) {
            if (ack) ack({ ok: false, message: err.message });
        }
    });
}