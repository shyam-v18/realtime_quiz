import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
        username: { type: String, required: true, unique: true, index: true },
        role: { type: String, enum: ['admin', 'student'], required: true },
        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending'
        },
        socketId: { type: String, default: null },
        connected: { type: Boolean, default: false }
    },
    { timestamps: true }
);

export default mongoose.model('User', userSchema);