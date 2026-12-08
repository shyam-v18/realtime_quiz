import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
        username: { type: String, required: true, unique: true, index: true },
        role: { type: String, enum: ['admin', 'student'], required: true },
        status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
        teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', default: null }, // For students
        connected: { type: Boolean, default: false }
    },
    { timestamps: true }
);

export default mongoose.model('User', userSchema);