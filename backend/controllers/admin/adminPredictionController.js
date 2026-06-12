const GroupPrediction = require('../../models/GroupPrediction');
const KnockoutPrediction = require('../../models/KnockoutPrediction');

// Get ANY user's group predictions (admin only)
const getUserGroupPredictions = async (req, res) => {
    try {
        const { userId } = req.params;
        const prediction = await GroupPrediction.findOne({ userId });
        
        if (prediction && prediction.predictions) {
            const result = Array.from(prediction.predictions.entries()).map(([groupName, pred]) => ({
                groupName,
                predictions: pred
            }));
            res.json(result);
        } else {
            res.json([]);
        }
    } catch (error) {
        console.error('Error getting user group predictions:', error);
        res.status(500).json([]);
    }
};

// Get ANY user's knockout predictions (admin only)
const getUserKnockoutPredictions = async (req, res) => {
    try {
        const { userId } = req.params;
        const prediction = await KnockoutPrediction.findOne({ userId });
        
        if (prediction) {
            const winners = {
                ...Object.fromEntries(prediction.round32 || new Map()),
                ...Object.fromEntries(prediction.round16 || new Map()),
                ...Object.fromEntries(prediction.quarterFinals || new Map()),
                ...Object.fromEntries(prediction.semiFinals || new Map()),
                FINAL: prediction.final,
                thirdPlaceTeams: prediction.thirdPlace || []
            };
            res.json(winners);
        } else {
            res.json({});
        }
    } catch (error) {
        console.error('Error getting user knockout predictions:', error);
        res.status(500).json({});
    }
};

// Get all group predictions summary (admin only)
const getAllGroupPredictions = async (req, res) => {
    try {
        const predictions = await GroupPrediction.find().populate('userId', 'name email');
        res.json(predictions);
    } catch (error) {
        res.status(500).json([]);
    }
};

// Get all knockout predictions summary (admin only)
const getAllKnockoutPredictions = async (req, res) => {
    try {
        const predictions = await KnockoutPrediction.find().populate('userId', 'name email');
        res.json(predictions);
    } catch (error) {
        res.status(500).json([]);
    }
};

module.exports = {
    getUserGroupPredictions,
    getUserKnockoutPredictions,
    getAllGroupPredictions,
    getAllKnockoutPredictions,
};