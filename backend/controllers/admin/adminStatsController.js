const User = require('../../models/User');
const DailyQuestion = require('../../models/DailyQuestion');
const GroupPrediction = require('../../models/GroupPrediction');
const KnockoutPrediction = require('../../models/KnockoutPrediction');
const UserAnswer = require('../../models/UserAnswer');

const getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalQuestions = await DailyQuestion.countDocuments();
        const totalGroupPredictions = await GroupPrediction.countDocuments();
        const totalKnockoutPredictions = await KnockoutPrediction.countDocuments();
        
        res.json({
            totalUsers,
            totalQuestions,
            totalPredictions: totalGroupPredictions + totalKnockoutPredictions,
            pendingResults: 0
        });
    } catch (error) {
        res.status(500).json({ totalUsers: 0, totalQuestions: 0, totalPredictions: 0, pendingResults: 0 });
    }
};

module.exports = { getDashboardStats };