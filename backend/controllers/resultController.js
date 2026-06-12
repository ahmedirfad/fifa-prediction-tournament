// backend/controllers/resultController.js
const DailyQuestion = require('../models/DailyQuestion');
const UserAnswer = require('../models/UserAnswer');

// Get dates that have declared results for the current user
const getResultsDates = async (req, res) => {
    try {
        const declaredQuestions = await DailyQuestion.find({
            isResultDeclared: true,
            correctAnswer: { $ne: null }
        }).select('matchDate').sort({ matchDate: -1 });
        
        const dates = [...new Set(declaredQuestions.map(q => 
            new Date(q.matchDate).toISOString().split('T')[0]
        ))];
        
        res.json({ dates });
    } catch (error) {
        console.error('Error in getResultsDates:', error);
        res.status(500).json({ dates: [] });
    }
};

// Get results for a specific date for the current user
const getResultsByDate = async (req, res) => {
    try {
        const { date } = req.params;
        const userId = req.user._id;
        
        const startDate = new Date(date);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(date);
        endDate.setHours(23, 59, 59, 999);
        
        const questions = await DailyQuestion.find({
            matchDate: { $gte: startDate, $lte: endDate },
            isResultDeclared: true,
            correctAnswer: { $ne: null }
        }).sort({ createdAt: 1 });
        
        const userAnswers = await UserAnswer.find({
            userId: userId,
            questionId: { $in: questions.map(q => q._id) },
        });
        
        const questionsWithResults = questions.map(question => ({
            ...question.toObject(),
            userAnswer: userAnswers.find(a => a.questionId.toString() === question._id.toString())?.answer || null,
            pointsEarned: userAnswers.find(a => a.questionId.toString() === question._id.toString())?.pointsEarned || 0,
            isCorrect: userAnswers.find(a => a.questionId.toString() === question._id.toString())?.isCorrect || false,
        }));
        
        res.json({ questions: questionsWithResults });
    } catch (error) {
        console.error('Error in getResultsByDate:', error);
        res.status(500).json({ questions: [] });
    }
};

module.exports = {
    getResultsDates,
    getResultsByDate,
};