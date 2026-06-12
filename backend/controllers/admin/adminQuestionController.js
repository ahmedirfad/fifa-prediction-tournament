const DailyQuestion = require('../../models/DailyQuestion');
const UserAnswer = require('../../models/UserAnswer');
const User = require('../../models/User');

// Get all questions (admin)
const getAllQuestions = async (req, res) => {
    try {
        const questions = await DailyQuestion.find()
            .sort({ matchDate: -1 })
            .populate('createdBy', 'name');
        res.json(questions);
    } catch (error) {
        console.error('Error fetching questions:', error);
        res.status(500).json([]);
    }
};

// Create question (admin)
const createQuestion = async (req, res) => {
    try {
        const { questionText, matchTitle, matchDate, deadline, condition, points } = req.body;

        const question = new DailyQuestion({
            questionText,
            matchTitle,
            matchDate: new Date(matchDate),
            deadline: new Date(deadline),
            condition: condition || '',
            points: points || 1,
            createdBy: req.user._id,
            isActive: true,
        });

        await question.save();
        res.status(201).json({ success: true, message: 'Question created!', question });
    } catch (error) {
        console.error('Error creating question:', error);
        res.status(500).json({ message: error.message });
    }
};

// Update question (admin)
const updateQuestion = async (req, res) => {
    try {
        const { id } = req.params;
        const question = await DailyQuestion.findByIdAndUpdate(id, req.body, { new: true });
        if (!question) return res.status(404).json({ message: 'Question not found' });
        res.json({ success: true, message: 'Question updated!', question });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete question (admin)
const deleteQuestion = async (req, res) => {
    try {
        const { id } = req.params;
        await DailyQuestion.findByIdAndDelete(id);
        await UserAnswer.deleteMany({ questionId: id });
        res.json({ success: true, message: 'Question deleted!' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Declare result (admin)
const declareResult = async (req, res) => {
    try {
        const { id } = req.params;
        const { correctAnswer } = req.body;

        const question = await DailyQuestion.findById(id);
        if (!question) return res.status(404).json({ message: 'Question not found' });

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

        res.json({ success: true, message: `Result declared! ${userAnswers.length} users processed.` });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get user answers for a specific question (admin)
const getUserAnswersForQuestion = async (req, res) => {
    try {
        const { questionId } = req.params;
        const answers = await UserAnswer.find({ questionId }).populate('userId', 'name email');
        res.json(answers);
    } catch (error) {
        res.status(500).json([]);
    }
};

// ========== NEW FUNCTION: Get all answers for a specific user (admin) ==========
const getUserAnswers = async (req, res) => {
    try {
        const { userId } = req.params;
        
        // Find all answers by this user
        const answers = await UserAnswer.find({ userId })
            .populate('questionId', 'questionText matchTitle points correctAnswer');
        
        // Format the response
        const formatted = answers.map(a => ({
            questionText: a.questionId?.questionText,
            matchTitle: a.questionId?.matchTitle,
            points: a.questionId?.points,
            answer: a.answer,
            pointsEarned: a.pointsEarned,
            isCorrect: a.isCorrect,
            correctAnswer: a.questionId?.correctAnswer,
            isResultDeclared: a.questionId?.isResultDeclared || false
        }));
        
        res.json(formatted);
    } catch (error) {
        console.error('Error fetching user answers:', error);
        res.status(500).json([]);
    }
};

module.exports = {
    getAllQuestions,
    createQuestion,
    updateQuestion,
    deleteQuestion,
    declareResult,
    getUserAnswersForQuestion,
    getUserAnswers,  // ← ADD THIS
};