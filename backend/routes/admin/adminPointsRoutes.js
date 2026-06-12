// backend/routes/admin/adminPointsRoutes.js
const express = require('express');
const router = express.Router();
const { protect, requireAdmin } = require('../../middleware/authMiddleware');

// Import all controller functions
const {
    getAllUsersForPointsManagement,
    getPointsStats,
    awardPointsManually,
    deductPointsManually,
    updateZeroPointMatch,
    bulkAwardPoints,
    resetAllPoints
} = require('../../controllers/admin/adminPointsController');

router.use(protect);
router.use(requireAdmin);

// Points management routes
router.get('/points/users', getAllUsersForPointsManagement);
router.get('/points/stats', getPointsStats);
router.post('/points/award', awardPointsManually);
router.post('/points/deduct', deductPointsManually);
router.put('/points/zero-match', updateZeroPointMatch);
router.post('/points/bulk-award', bulkAwardPoints);
router.post('/points/reset-all', resetAllPoints);

module.exports = router;