import mongoose from 'mongoose';

const quizSessionSchema = new mongoose.Schema(
    {
        title: { type: String, default: 'Live Quiz', trim: true },
        status: { type: String, enum: ['idle', 'active', 'ended'], default: 'idle' },
        currentIndex: { type: Number, default: -1 },
        revealed: { type: Boolean, default: false },
        totalQuestions: { type: Number, default: 0 },
        startedAt: Date,
        endedAt: Date
    },
    { timestamps: true }
);

quizSessionSchema.statics.getSingleton = async function () {
    let s = await this.findOne();
    if (!s) {
        s = await this.create({ status: 'idle', currentIndex: -1, revealed: false });
    }
    return s;
};

export default mongoose.model('QuizSession', quizSessionSchema);