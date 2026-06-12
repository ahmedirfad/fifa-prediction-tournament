const User = require('../models/User');
const Highlight = require('../models/Highlight');
const UserAnswer = require('../models/UserAnswer');

// Get leaderboard (public)
// backend/controllers/userController.js - UPDATE getLeaderboard
// backend/controllers/userController.js - Update getLeaderboard
const getLeaderboard = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        
        const users = await User.find()
            .select('name totalPoints dailyPoints zeroPointMatch');
        
        // Calculate existing points and today's points for each user
        const rankedUsers = users.map(user => {
            const todayPoints = user.dailyPoints?.get(today) || 0;
            const existingPoints = (user.totalPoints || 0) - todayPoints;
            
            return {
                _id: user._id,
                name: user.name,
                totalPoints: user.totalPoints || 0,
                existingPoints: existingPoints,
                todayPoints: todayPoints,
                zeroPointMatch: user.zeroPointMatch || 0
            };
        });
        
        // Sort: higher total points first, then lower zeroPointMatch
        rankedUsers.sort((a, b) => {
            if (a.totalPoints !== b.totalPoints) {
                return b.totalPoints - a.totalPoints;
            }
            return a.zeroPointMatch - b.zeroPointMatch;
        });
        
        // Calculate ranks with tie-breaking
        let currentRank = 1;
        let previousUser = null;
        const rankedWithRanks = [];
        
        for (let i = 0; i < rankedUsers.length; i++) {
            const user = rankedUsers[i];
            
            if (previousUser) {
                if (user.totalPoints === previousUser.totalPoints && 
                    user.zeroPointMatch === previousUser.zeroPointMatch) {
                    user.rank = previousUser.rank;
                } else {
                    currentRank = i + 1;
                    user.rank = currentRank;
                }
            } else {
                user.rank = currentRank;
            }
            
            rankedWithRanks.push(user);
            previousUser = user;
        }
        
        res.json(rankedWithRanks);
    } catch (error) {
        console.error('Leaderboard error:', error);
        res.status(500).json([]);
    }
};

// Get current user's own profile (using x-user-id header)
const getMyProfile = async (req, res) => {
    try {
        const userId = req.headers['x-user-id'];
        const user = await User.findById(userId).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update own user profile
const updateUserProfile = async (req, res) => {
    try {
        const userId = req.headers['x-user-id'];
        const { favoriteNation, phone, bio, profilePhoto } = req.body;
        
        const user = await User.findByIdAndUpdate(
            userId,
            { 
                favoriteNation: favoriteNation || '',
                phone: phone || '',
                bio: bio || '',
                profilePhoto: profilePhoto || ''
            },
            { new: true }
        ).select('-password');
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        res.json({ success: true, user });
    } catch (error) {
        console.error('Error updating profile:', error);
        res.status(500).json({ message: error.message });
    }
};

// Get own bracket image
const getBracketImage = async (req, res) => {
    try {
        const userId = req.headers['x-user-id'];
        const user = await User.findById(userId).select('bracketImage');
        res.json({ bracketImage: user?.bracketImage || null });
    } catch (error) {
        console.error('Error fetching bracket image:', error);
        res.status(500).json({ bracketImage: null });
    }
};

// Save own bracket image
const saveBracketImage = async (req, res) => {
    try {
        const { bracketImage } = req.body;
        const userId = req.headers['x-user-id'];
        
        await User.findByIdAndUpdate(userId, { bracketImage });
        res.json({ success: true, message: 'Bracket image saved!' });
    } catch (error) {
        console.error('Error saving bracket image:', error);
        res.status(500).json({ message: error.message });
    }
};

// Get own points history
const getMyPointsHistory = async (req, res) => {
    try {
        const userId = req.headers['x-user-id'];
        const { days = 7 } = req.query;
        
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        
        const answers = await UserAnswer.find({
            userId: userId,
            submittedAt: { $gte: startDate }
        }).sort({ submittedAt: 1 });
        
        const pointsByDate = {};
        answers.forEach(answer => {
            const dateKey = answer.submittedAt.toISOString().split('T')[0];
            if (!pointsByDate[dateKey]) pointsByDate[dateKey] = 0;
            pointsByDate[dateKey] += answer.pointsEarned || 0;
        });
        
        const history = Object.entries(pointsByDate).map(([date, points]) => ({
            date,
            totalPoints: points
        }));
        
        res.json(history);
    } catch (error) {
        console.error('Error fetching points history:', error);
        res.status(500).json([]);
    }
};

// Get highlights (public)
const getHighlights = async (req, res) => {
    try {
        const highlights = await Highlight.find().sort({ createdAt: -1 }).limit(15);
        res.json(highlights);
    } catch (error) {
        console.error('Error fetching highlights:', error);
        res.status(500).json([]);
    }
};

module.exports = { 
    getLeaderboard,
    getMyProfile,
    updateUserProfile,
    getBracketImage,
    saveBracketImage,
    getMyPointsHistory,
    getHighlights
};