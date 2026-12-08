import mongoose from 'mongoose';

const optionSchema = new mongoose.Schema({
    id: { type: String, required: true },
    text: { type: String, required: true },
    value: { type: String, required: true }
}, { _id: false });

const questionSchema = new mongoose.Schema({
    teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    text: { type: String, required: true },
    options: { type: [optionSchema], required: true }
}, { timestamps: true });

export default mongoose.model('Question', questionSchema);