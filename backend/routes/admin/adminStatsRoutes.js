const express = require('express');
const router = express.Router();
const { protect, requireAdmin } = require('../../middleware/authMiddleware');
const { getDashboardStats } = require('../../controllers/admin/adminStatsController');

router.use(protect);
router.use(requireAdmin);

router.get('/stats', getDashboardStats);

module.exports = router;