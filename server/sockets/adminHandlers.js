import User from '../models/User.js';
import Team from '../models/Team.js';
import Question from '../models/Question.js';
import { questionForAdminCRUD, questionForQuiz } from '../utils/dto.js';
import { registerQuizControlHandlers } from './quizControlHandlers.js';

export function registerAdminHandlers(io, socket) {
    const { uid: adminId } = socket.data.user;

    socket.on('admin:get-teams', async (ack) => {
        const teams = await Team.find({ adminId }).lean();
        socket.emit('admin:teams-list', teams);
        if (ack) ack({ ok: true });
    });

    socket.on('admin:create-team', async ({ name }, ack) => {
        try {
            const joinCode = Math.random().toString(36).substring(2, 8).toUpperCase();
            await Team.create({ name, joinCode, adminId });
            const teams = await Team.find({ adminId }).lean();
            io.to(`admin:${adminId}`).emit('admin:teams-list', teams);
            if (ack) ack({ ok: true });
        } catch (err) { if (ack) ack({ ok: false, message: err.message }); }
    });

    socket.on('admin:join-team', async ({ teamId }, ack) => {
        try {
            const team = await Team.findOne({ _id: teamId, adminId });
            if (!team) throw new Error('Team not found or unauthorized');

            socket.join(`team:${teamId}`);
            const questions = await Question.find({ teamId }).sort({ createdAt: 1 }).lean();
            socket.emit('admin:questions-list', questions.map(questionForAdminCRUD));

            registerQuizControlHandlers(io, socket, teamId);
            if (ack) ack({ ok: true });
        } catch (err) { if (ack) ack({ ok: false, message: err.message }); }
    });

    socket.on('admin:get-pending', async ({ teamId }, ack) => {
        const pending = await User.find({ teamId, role: 'student', status: 'pending' }).lean();
        socket.emit('admin:pending-list', pending);
        if (ack) ack({ ok: true });
    });

    socket.on('admin:accept-student', async ({ studentId }, ack) => {
        try {
            const student = await User.findById(studentId);
            if (!student) throw new Error('Student not found');

            student.status = 'approved';
            await student.save();

            io.to(`user:${studentId}`).emit('student:approved');
            socket.emit('admin:student-approved', { studentId });

            if (ack) ack({ ok: true });
        } catch (err) { if (ack) ack({ ok: false, message: err.message }); }
    });

    // Helper to refresh both questions list and session state
    const refreshTeamData = async (teamId) => {
        const questions = await Question.find({ teamId }).sort({ createdAt: 1 }).lean();
        io.to(`admin:${adminId}`).emit('admin:questions-list', questions.map(questionForAdminCRUD));

        // Push the updated question count to the Quiz Control Panel
        const team = await Team.findById(teamId);
        const q = team.currentQuestionIndex >= 0 ? questions[team.currentQuestionIndex] : null;
        socket.emit('admin:session-state', {
            status: team.status,
            currentIndex: team.currentQuestionIndex,
            totalQuestions: questions.length, // Unlocks the Start button
            revealed: team.revealed,
            question: q ? questionForQuiz(q) : null
        });
    };

    socket.on('admin:create-question', async ({ teamId, text, options }, ack) => {
        try {
            const team = await Team.findOne({ _id: teamId, adminId });
            if (!team) throw new Error('Unauthorized');
            if (team.status === 'active') throw new Error('Cannot modify while active');

            await Question.create({ teamId, text, options });
            await refreshTeamData(teamId);

            if (ack) ack({ ok: true });
        } catch (err) { if (ack) ack({ ok: false, message: err.message }); }
    });

    socket.on('admin:delete-question', async ({ id, teamId }, ack) => {
        try {
            const team = await Team.findOne({ _id: teamId, adminId });
            if (!team) throw new Error('Unauthorized');
            if (team.status === 'active') throw new Error('Cannot modify while active');

            await Question.findByIdAndDelete(id);
            await refreshTeamData(teamId);

            if (ack) ack({ ok: true });
        } catch (err) { if (ack) ack({ ok: false, message: err.message }); }
    });
}