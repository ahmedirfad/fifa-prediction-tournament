// backend/routes/admin/index.js - UPDATE THIS
const express = require('express');
const router = express.Router();
const { protect, requireAdmin } = require('../../middleware/authMiddleware');

const userRoutes = require('./adminUserRoutes');
const predictionRoutes = require('./adminPredictionRoutes');
const questionRoutes = require('./adminQuestionRoutes');
const statsRoutes = require('./adminStatsRoutes');
const pointsRoutes = require('./adminPointsRoutes'); // ← ADD THIS

router.use(protect);
router.use(requireAdmin);

router.use('/', userRoutes);
router.use('/', predictionRoutes);
router.use('/', questionRoutes);
router.use('/', statsRoutes);
router.use('/', pointsRoutes); // ← ADD THIS

module.exports = router;