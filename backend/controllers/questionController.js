const DailyQuestion = require('../models/DailyQuestion');
const UserAnswer = require('../models/UserAnswer');

// ========== USER ROUTES ==========

// Get questions grouped by date — returns all active questions across dates
const getTodaysQuestions = async (req, res) => {
    try {
        const { date } = req.query;

        let query = { isActive: true };

        if (date) {
            const start = new Date(date);
            start.setHours(0, 0, 0, 0);
            const end = new Date(date);
            end.setHours(23, 59, 59, 999);
            query.matchDate = { $gte: start, $lte: end };
        }

        const questions = await DailyQuestion.find(query)
            .sort({ matchDate: 1, deadline: 1 });

        const userAnswers = await UserAnswer.find({
            userId: req.user._id,
            questionId: { $in: questions.map(q => q._id) },
        });

        const questionsWithAnswers = questions.map(question => ({
            ...question.toObject(),
            userAnswer: userAnswers.find(
                a => a.questionId.toString() === question._id.toString()
            )?.answer || null,
            pointsEarned: userAnswers.find(
                a => a.questionId.toString() === question._id.toString()
            )?.pointsEarned || 0,
            isSubmitted: userAnswers.some(
                a => a.questionId.toString() === question._id.toString()
            ),
        }));

        const grouped = {};
        questionsWithAnswers.forEach(q => {
            const key = q.matchDate
                ? new Date(q.matchDate).toISOString().split('T')[0]
                : 'no-date';
            if (!grouped[key]) grouped[key] = [];
            grouped[key].push(q);
        });

        res.json({ questions: questionsWithAnswers, grouped });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get available match dates (for date picker tabs)
const getAvailableDates = async (req, res) => {
    try {
        const questions = await DailyQuestion.find({ isActive: true })
            .select('matchDate')
            .sort({ matchDate: 1 });

        const dates = [...new Set(
            questions
                .filter(q => q.matchDate)
                .map(q => new Date(q.matchDate).toISOString().split('T')[0])
        )];

        res.json({ dates });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get questions by date (for history)
const getQuestionsByDate = async (req, res) => {
    try {
        const { date } = req.params;
        const startDate = new Date(date);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(date);
        endDate.setHours(23, 59, 59, 999);

        const questions = await DailyQuestion.find({
            matchDate: { $gte: startDate, $lte: endDate },
            isActive: true,
        }).sort({ matchDate: 1 });

        const userAnswers = await UserAnswer.find({
            userId: req.user._id,
            questionId: { $in: questions.map(q => q._id) },
        });

        const questionsWithAnswers = questions.map(question => ({
            ...question.toObject(),
            userAnswer: userAnswers.find(
                a => a.questionId.toString() === question._id.toString()
            )?.answer || null,
            pointsEarned: userAnswers.find(
                a => a.questionId.toString() === question._id.toString()
            )?.pointsEarned || 0,
        }));

        res.json(questionsWithAnswers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Submit or update answer
const submitAnswer = async (req, res) => {
    try {
        const { questionId, answer } = req.body;
        const userId = req.user._id;

        const question = await DailyQuestion.findById(questionId);
        if (!question) {
            return res.status(404).json({ message: 'Question not found' });
        }

        if (new Date() > new Date(question.deadline)) {
            return res.status(400).json({ message: 'Deadline has passed. Cannot submit answer.' });
        }

        await UserAnswer.findOneAndUpdate(
            { userId, questionId },
            { answer, updatedAt: new Date() },
            { upsert: true, new: true }
        );

        res.json({ success: true, message: 'Answer saved!' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getTodaysQuestions,
    getAvailableDates,
    getQuestionsByDate,
    submitAnswer,
};