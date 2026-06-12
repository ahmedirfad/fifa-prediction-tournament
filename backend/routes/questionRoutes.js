const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
    getTodaysQuestions,
    getAvailableDates,
    getQuestionsByDate,
    submitAnswer,
} = require('../controllers/questionController');

// User routes (authenticated)
router.get('/dates', protect, getAvailableDates);
router.get('/today', protect, getTodaysQuestions);
router.get('/date/:date', protect, getQuestionsByDate);
router.post('/submit', protect, submitAnswer);
module.exports = router;