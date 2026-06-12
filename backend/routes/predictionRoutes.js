const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
    saveGroupPredictions,
    getGroupPredictions,
    saveKnockoutPredictions,
    getKnockoutPredictions,
    saveThirdPlaceTeams,
    getThirdPlaceTeams,
} = require('../controllers/predictionController');

// All routes require authentication
router.use(protect);

router.post('/group', saveGroupPredictions);
router.get('/group', getGroupPredictions);
router.post('/knockout', saveKnockoutPredictions);
router.get('/knockout', getKnockoutPredictions);
router.post('/third-place', saveThirdPlaceTeams);
router.get('/third-place', getThirdPlaceTeams);

module.exports = router;