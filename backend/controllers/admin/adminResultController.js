const DailyQuestion = require('../../models/DailyQuestion');
const UserAnswer = require('../../models/UserAnswer');
const User = require('../../models/User');

// Declare result for a question
const declareResult = async (req, res) => {
    try {
        const { id } = req.params;
        const { correctAnswer } = req.body;

        const question = await DailyQuestion.findById(id);
        if (!question) {
            return res.status(404).json({ message: 'Question not found' });
        }

        question.correctAnswer = correctAnswer;
        question.isResultDeclared = true;
        await question.save();

        const userAnswers = await UserAnswer.find({ questionId: id });

        for (const userAnswer of userAnswers) {
            const isCorrect = userAnswer.answer?.trim().toLowerCase() === correctAnswer.trim().toLowerCase();
            userAnswer.pointsEarned = isCorrect ? question.points : 0;
            userAnswer.isCorrect = isCorrect;
            await userAnswer.save();

            await User.findByIdAndUpdate(userAnswer.userId, {
                $inc: { totalPoints: userAnswer.pointsEarned }
            });
        }

        res.json({
            success: true,
            message: `Result declared! ${userAnswers.length} users processed.`,
            totalUsers: userAnswers.length,
        });
    } catch (error) {
        console.error('Error declaring result:', error);
        res.status(500).json({ message: error.message });
    }
};

// Get all declared results (admin view)
const getAllDeclaredResults = async (req, res) => {
    try {
        const results = await DailyQuestion.find({
            isResultDeclared: true,
            correctAnswer: { $ne: null }
        }).sort({ matchDate: -1 }).populate('createdBy', 'name');
        
        res.json(results);
    } catch (error) {
        console.error('Error fetching declared results:', error);
        res.status(500).json([]);
    }
};

module.exports = {
    declareResult,
    getAllDeclaredResults,
};