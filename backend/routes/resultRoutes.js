// backend/routes/resultRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
    getResultsDates,
    getResultsByDate,
} = require('../controllers/resultController');

// User results routes
router.get('/dates', protect, getResultsDates);
router.get('/date/:date', protect, getResultsByDate);

module.exports = router;