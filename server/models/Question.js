import mongoose from 'mongoose';

const optionSchema = new mongoose.Schema({
    id: { type: String, required: true },    // e.g., 'opt_1'
    text: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true } // The hidden value
}, { _id: false });

const questionSchema = new mongoose.Schema(
    {
        text: { type: String, required: true, trim: true },
        options: { type: [optionSchema], required: true }
    },
    { timestamps: true }
);

export default mongoose.model('Question', questionSchema);