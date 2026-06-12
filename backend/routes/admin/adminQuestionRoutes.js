const express = require('express');
const router = express.Router();
const { protect, requireAdmin } = require('../../middleware/authMiddleware');
const {
    getAllQuestions,
    createQuestion,
    updateQuestion,
    deleteQuestion,
    declareResult,
    getUserAnswersForQuestion,
    getUserAnswers,  // ← ADD THIS
} = require('../../controllers/admin/adminQuestionController');

// All routes require admin access
router.use(protect);
router.use(requireAdmin);

router.get('/questions/admin/all', getAllQuestions);
router.post('/questions/admin/create', createQuestion);
router.put('/questions/admin/:id', updateQuestion);
router.delete('/questions/admin/:id', deleteQuestion);
router.post('/questions/admin/:id/result', declareResult);
router.get('/questions/admin/:questionId/answers', getUserAnswersForQuestion);
router.get('/questions/user/:userId/answers', getUserAnswers);  // ← ADD THIS ROUTE

module.exports = router;