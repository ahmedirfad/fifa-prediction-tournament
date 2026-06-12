const mongoose = require('mongoose');

const groupPredictionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    predictions: {
        type: Map,
        of: {
            first: String,
            second: String,
            third: String,
            fourth: String,
        },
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

groupPredictionSchema.index({ userId: 1 }, { unique: true });

module.exports = mongoose.model('GroupPrediction', groupPredictionSchema);