const express = require('express');
const router = express.Router();
const { protect, requireAdmin } = require('../../middleware/authMiddleware');
const {
    getAllUsers,
    getUserById,
    updateUser,
    resetUserPassword,
    deleteUser,
    getUserBracketImage,
    getUserPointsHistory,
} = require('../../controllers/admin/adminUserController');

router.use(protect);
router.use(requireAdmin);

router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id', updateUser);
router.post('/users/:id/reset-password', resetUserPassword);
router.delete('/users/:id', deleteUser);
router.get('/users/:id/bracket-image', getUserBracketImage);
router.get('/users/:id/points-history', getUserPointsHistory);

module.exports = router;