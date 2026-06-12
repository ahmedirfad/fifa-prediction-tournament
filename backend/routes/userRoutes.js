const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
    getLeaderboard,
    getMyProfile,
    updateUserProfile,
    getBracketImage,
    saveBracketImage,
    getMyPointsHistory,
    getHighlights,
} = require('../controllers/userController');

// Public routes
router.get('/leaderboard', getLeaderboard);
router.get('/highlights', getHighlights);

// Protected user routes (using x-user-id header)
router.get('/me', protect, getMyProfile);
router.put('/profile', protect, updateUserProfile);
router.get('/bracket-image', protect, getBracketImage);
router.post('/save-bracket-image', protect, saveBracketImage);
router.get('/my-points-history', protect, getMyPointsHistory);

module.exports = router;