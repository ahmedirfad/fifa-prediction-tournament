const mongoose = require('mongoose');

const userAnswerSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    questionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'DailyQuestion',
        required: true,
    },
    answer: {
        type: String,
        required: true,
    },
    pointsEarned: {
        type: Number,
        default: 0,
    },
    isCorrect: {
        type: Boolean,
        default: false,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
});

userAnswerSchema.index({ userId: 1, questionId: 1 }, { unique: true });

module.exports = mongoose.model('UserAnswer', userAnswerSchema);