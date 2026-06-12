const GroupPrediction = require('../models/GroupPrediction');
const KnockoutPrediction = require('../models/KnockoutPrediction');

// Save group predictions
const saveGroupPredictions = async (req, res) => {
    console.log('📝 Saving group predictions for user:', req.user.id);
    
    try {
        const { predictions } = req.body;
        const userId = req.user.id;
        
        await GroupPrediction.findOneAndUpdate(
            { userId },
            { 
                predictions: new Map(Object.entries(predictions)),
                updatedAt: new Date()
            },
            { upsert: true, new: true }
        );
        
        res.json({ success: true, message: 'Group predictions saved!' });
    } catch (error) {
        console.error('Error saving group predictions:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get group predictions
const getGroupPredictions = async (req, res) => {
    console.log('📖 Getting group predictions for user:', req.user.id);
    
    try {
        const userId = req.user.id;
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
        console.error('Error getting group predictions:', error);
        res.status(500).json([]);
    }
};

// Save knockout predictions
const saveKnockoutPredictions = async (req, res) => {
    console.log('🏆 Saving knockout predictions for user:', req.user.id);
    
    try {
        const userId = req.user.id;
        let { round32, round16, quarterFinals, semiFinals, final, thirdPlaceTeams, winners } = req.body;
        
        if (winners) {
            round32 = {};
            round16 = {};
            quarterFinals = {};
            semiFinals = {};
            final = null;
            
            for (const [key, value] of Object.entries(winners)) {
                if (key.startsWith('M')) {
                    round32[key] = value;
                } else if (key.startsWith('R16')) {
                    round16[key] = value;
                } else if (key.startsWith('QF')) {
                    quarterFinals[key] = value;
                } else if (key.startsWith('SF')) {
                    semiFinals[key] = value;
                } else if (key === 'FINAL') {
                    final = value;
                } else if (key === 'BRONZE') {
                    semiFinals[key] = value;
                }
            }
        }
        
        await KnockoutPrediction.findOneAndUpdate(
            { userId },
            {
                round32: new Map(Object.entries(round32 || {})),
                round16: new Map(Object.entries(round16 || {})),
                quarterFinals: new Map(Object.entries(quarterFinals || {})),
                semiFinals: new Map(Object.entries(semiFinals || {})),
                final: final || null,
                updatedAt: new Date()
            },
            { upsert: true }
        );
        
        res.json({ success: true, message: 'Knockout predictions saved!' });
    } catch (error) {
        console.error('Error saving knockout predictions:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get knockout predictions
const getKnockoutPredictions = async (req, res) => {
    console.log('🏆 Getting knockout predictions for user:', req.user.id);
    
    try {
        const userId = req.user.id;
        const prediction = await KnockoutPrediction.findOne({ userId });
        
        if (prediction) {
            const winners = {
                ...Object.fromEntries(prediction.round32 || new Map()),
                ...Object.fromEntries(prediction.round16 || new Map()),
                ...Object.fromEntries(prediction.quarterFinals || new Map()),
                ...Object.fromEntries(prediction.semiFinals || new Map()),
                FINAL: prediction.final
            };
            res.json(winners);
        } else {
            res.json({});
        }
    } catch (error) {
        console.error('Error getting knockout predictions:', error);
        res.status(500).json({});
    }
};

// Save third place teams
const saveThirdPlaceTeams = async (req, res) => {
    console.log('🥉 Saving third place teams for user:', req.user.id);
    
    try {
        const userId = req.user.id;
        const { thirdPlaceTeams } = req.body;
        
        await KnockoutPrediction.findOneAndUpdate(
            { userId },
            { thirdPlace: thirdPlaceTeams, updatedAt: new Date() },
            { upsert: true }
        );
        
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false });
    }
};

// Get third place teams
const getThirdPlaceTeams = async (req, res) => {
    try {
        const userId = req.user.id;
        const prediction = await KnockoutPrediction.findOne({ userId });
        res.json(prediction?.thirdPlace || []);
    } catch (error) {
        res.status(500).json([]);
    }
};

module.exports = {
    saveGroupPredictions,
    getGroupPredictions,
    saveKnockoutPredictions,
    getKnockoutPredictions,
    saveThirdPlaceTeams,
    getThirdPlaceTeams,
};