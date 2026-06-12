const express = require('express');
const router = express.Router();
const { protect, requireAdmin } = require('../../middleware/authMiddleware');
const {
    declareResult,
    getDeclaredResults,
    getAllDeclaredResults,
} = require('../../controllers/admin/adminResultController');

router.use(protect);
router.use(requireAdmin);

router.post('/questions/:id/result', declareResult);
router.get('/results', getAllDeclaredResults);

module.exports = router;