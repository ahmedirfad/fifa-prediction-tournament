const mongoose = require('mongoose');

const knockoutPredictionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    round32: {
        type: Map,
        of: String,
        default: {},
    },
    round16: {
        type: Map,
        of: String,
        default: {},
    },
    quarterFinals: {
        type: Map,
        of: String,
        default: {},
    },
    semiFinals: {
        type: Map,
        of: String,
        default: {},
    },
    final: {
        type: String,
        default: null,
    },
    thirdPlace: {
        type: [String],
        default: [],
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
});

knockoutPredictionSchema.index({ userId: 1 }, { unique: true });

module.exports = mongoose.model('KnockoutPrediction', knockoutPredictionSchema);