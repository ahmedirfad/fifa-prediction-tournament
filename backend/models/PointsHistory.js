const mongoose = require('mongoose');

const PointsHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  dailyPoints: {
    type: Number,
    default: 0
  },
  groupStagePoints: {
    type: Number,
    default: 0
  },
  knockoutPoints: {
    type: Number,
    default: 0
  },
  totalPoints: {
    type: Number,
    default: 0
  },
  breakdown: [{
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DailyQuestion'
    },
    points: Number
  }]
});

module.exports = mongoose.model('PointsHistory', PointsHistorySchema);