import User from '../models/User.js';
import Team from '../models/Team.js';
import Question from '../models/Question.js';
import { questionForQuiz } from '../utils/dto.js';

export async function registerStudentHandlers(io, socket) {
    const { uid, teamId } = socket.data.user;
    await User.findByIdAndUpdate(uid, { connected: true });

    const student = await User.findById(uid).lean();
    const team = await Team.findById(teamId).lean();

    if (!team) return;

    // If already approved, let them in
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
                if (team.revealed) socket.emit('quiz:values-revealed', { options: q.options });
            }
        }
    } else {
        // If pending, tell the Admin in that specific team room!
        // If pending, tell the Admin in that specific team room!
        io.to(`team:${teamId}`).emit('student:join-request', {
            _id: student._id.toString(), // <--- Change uid to _id
            username: student.username,
            status: student.status
        });
    }
}