import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema({
    teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    studentName: { type: String, required: true },
    submittedText: { type: String, required: true },
    status: { type: String, enum: ['pending', 'correct', 'wrong'], default: 'pending' },
    points: { type: String, default: null } // Filled by Admin
}, { timestamps: true });

export default mongoose.model('Submission', submissionSchema);