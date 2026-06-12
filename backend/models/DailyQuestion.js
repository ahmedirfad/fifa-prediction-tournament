const mongoose = require('mongoose');

const dailyQuestionSchema = new mongoose.Schema({
    matchTitle:       { type: String, required: true },
    questionText:     { type: String, required: true },
    condition:        { type: String, default: '' },
    points:           { type: Number, default: 1 },
    matchDate:        { type: Date, required: true },   // ← added
    deadline:         { type: Date, required: true },   // ← added
    isActive:         { type: Boolean, default: true }, // ← added
    correctAnswer:    { type: String, default: null },
    isResultDeclared: { type: Boolean, default: false },
    createdBy:        { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt:        { type: Date, default: Date.now },
});

module.exports = mongoose.model('DailyQuestion', dailyQuestionSchema);
