const express = require('express');
const router = express.Router();
const { protect, requireAdmin } = require('../../middleware/authMiddleware');
const {
    getUserGroupPredictions,
    getUserKnockoutPredictions,
    getAllGroupPredictions,
    getAllKnockoutPredictions,
} = require('../../controllers/admin/adminPredictionController');

router.use(protect);
router.use(requireAdmin);

router.get('/predictions/group/:userId', getUserGroupPredictions);
router.get('/predictions/knockout/:userId', getUserKnockoutPredictions);
router.get('/predictions/groups/all', getAllGroupPredictions);
router.get('/predictions/knockout/all', getAllKnockoutPredictions);

module.exports = router;