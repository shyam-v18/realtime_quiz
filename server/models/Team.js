import mongoose from 'mongoose';

const teamSchema = new mongoose.Schema({
    name: { type: String, required: true },
    joinCode: { type: String, required: true, unique: true },
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['idle', 'active', 'ended'], default: 'idle' },
    currentQuestionIndex: { type: Number, default: -1 },
    revealed: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('Team', teamSchema);