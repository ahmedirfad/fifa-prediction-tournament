// backend/controllers/admin/adminPointsController.js
const User = require('../../models/User');
const Highlight = require('../../models/Highlight');

// Helper function to get today's date in YYYY-MM-DD
const getToday = () => new Date().toISOString().split('T')[0];

// Get all users with points for admin management (WITH DAILY BREAKDOWN)
const getAllUsersForPointsManagement = async (req, res) => {
    try {
        const today = getToday();
        const users = await User.find()
            .select('name email totalPoints dailyPoints zeroPointMatch role');
        
        // Calculate existing points and today's points for each user
        const rankedUsers = users.map(user => {
            const userObj = user.toObject();
            const todayPoints = user.dailyPoints?.get(today) || 0;
            const existingPoints = (user.totalPoints || 0) - todayPoints;
            
            return {
                _id: userObj._id,
                name: userObj.name,
                email: userObj.email,
                totalPoints: userObj.totalPoints || 0,
                existingPoints: existingPoints,
                todayPoints: todayPoints,
                zeroPointMatch: userObj.zeroPointMatch || 0,
                role: userObj.role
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
            
            previousUser = user;
        }
        
        res.json(rankedUsers);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ message: error.message });
    }
};

// Get points statistics
const getPointsStats = async (req, res) => {
    try {
        const users = await User.find().select('totalPoints');
        const totalUsers = users.length;
        const totalPoints = users.reduce((sum, user) => sum + (user.totalPoints || 0), 0);
        const averagePoints = totalUsers > 0 ? Math.round(totalPoints / totalUsers) : 0;
        const highestPoints = users.length > 0 ? Math.max(...users.map(u => u.totalPoints || 0)) : 0;
        
        res.json({ totalUsers, totalPoints, averagePoints, highestPoints });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Manually award points to a user (ALLOW 0 POINTS)
const awardPointsManually = async (req, res) => {
    try {
        const { userId, points, reason } = req.body;
        const today = getToday();
        
        if (!userId || points === undefined || points === null) {
            return res.status(400).json({ message: 'Invalid points or user ID' });
        }
        
        if (points < 0) {
            return res.status(400).json({ message: 'Points cannot be negative. Use deduct endpoint for negative points.' });
        }
        
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        const oldTotalPoints = user.totalPoints || 0;
        const currentTodayPoints = user.dailyPoints?.get(today) || 0;
        
        // Check if this is a zero point award
        const isZeroPointAward = points === 0;
        
        // Initialize dailyPoints Map if not exists
        if (!user.dailyPoints) {
            user.dailyPoints = new Map();
        }
        
        let newTodayPoints;
        let zeroPointMatchIncrement = 0;
        
        if (isZeroPointAward) {
            // For zero points, we want to mark this day as a zero point match
            // Only increment if they haven't already gotten points today
            if (currentTodayPoints === 0) {
                // If they haven't gotten any points today, mark as zero point match
                newTodayPoints = 0;
                zeroPointMatchIncrement = 1;
                user.zeroPointMatch = (user.zeroPointMatch || 0) + 1;
            } else {
                // They already have points today, can't mark as zero
                return res.status(400).json({ 
                    message: `User already has ${currentTodayPoints} points today. Cannot mark as zero point match.` 
                });
            }
        } else {
            // Normal points award
            newTodayPoints = currentTodayPoints + points;
            
            // If they previously had 0 points for today and now getting points,
            // we need to adjust zeroPointMatch (remove the zero point mark)
            if (currentTodayPoints === 0 && user.zeroPointMatch > 0) {
                // Check if this day was marked as zero point match
                // We'll decrement zeroPointMatch since they're now getting points
                const wasZeroDay = user.dailyPoints?.get(today) === 0;
                if (wasZeroDay) {
                    user.zeroPointMatch = Math.max(0, (user.zeroPointMatch || 0) - 1);
                    zeroPointMatchIncrement = -1;
                }
            }
        }
        
        // Update daily points
        user.dailyPoints.set(today, newTodayPoints);
        
        // Update total points (only if not zero point award)
        if (!isZeroPointAward) {
            user.totalPoints = oldTotalPoints + points;
        }
        
        await user.save();
        
        // Create highlight for this award
        let title, content;
        if (isZeroPointAward) {
            title = `📊 Zero Point Match`;
            content = `${user.name} scored 0 points on ${today}. Zero point count: ${user.zeroPointMatch}`;
        } else {
            title = `✨ Points Awarded!`;
            content = `${user.name} has been awarded ${points} points! ${reason || 'Great performance!'} (Today: ${currentTodayPoints} → ${newTodayPoints} | Total: ${oldTotalPoints} → ${user.totalPoints})`;
        }
        
        const highlight = new Highlight({
            title,
            content,
            createdBy: req.user._id
        });
        await highlight.save();
        
        // Calculate existing points for response
        const existingPoints = user.totalPoints - newTodayPoints;
        
        res.json({ 
            success: true, 
            message: isZeroPointAward 
                ? `Marked 0 points for ${user.name} on ${today}. Zero point match count: ${user.zeroPointMatch}`
                : `Awarded ${points} points to ${user.name}`,
            user: {
                id: user._id,
                name: user.name,
                totalPoints: user.totalPoints,
                existingPoints: existingPoints,
                todayPoints: newTodayPoints,
                zeroPointMatch: user.zeroPointMatch || 0,
                zeroPointIncremented: zeroPointMatchIncrement
            }
        });
    } catch (error) {
        console.error('Error awarding points:', error);
        res.status(500).json({ message: error.message });
    }
};

// Manually deduct points from a user
const deductPointsManually = async (req, res) => {
    try {
        const { userId, points, reason } = req.body;
        const today = getToday();
        
        if (!userId || !points || points <= 0) {
            return res.status(400).json({ message: 'Invalid points or user ID' });
        }
        
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        const oldTotalPoints = user.totalPoints || 0;
        const currentTodayPoints = user.dailyPoints?.get(today) || 0;
        const newTodayPoints = Math.max(0, currentTodayPoints - points);
        
        // Initialize dailyPoints Map if not exists
        if (!user.dailyPoints) {
            user.dailyPoints = new Map();
        }
        
        // Update daily points
        user.dailyPoints.set(today, newTodayPoints);
        
        // Update total points
        user.totalPoints = Math.max(0, oldTotalPoints - points);
        
        await user.save();
        
        // Create highlight for deduction
        const highlight = new Highlight({
            title: `⚠️ Points Deducted`,
            content: `${user.name} had ${points} points deducted. ${reason || 'Please review answers.'} (Today: ${currentTodayPoints} → ${newTodayPoints} | Total: ${oldTotalPoints} → ${user.totalPoints})`,
            createdBy: req.user._id
        });
        await highlight.save();
        
        // Calculate existing points for response
        const existingPoints = user.totalPoints - newTodayPoints;
        
        res.json({ 
            success: true, 
            message: `Deducted ${points} points from ${user.name}`,
            user: {
                id: user._id,
                name: user.name,
                totalPoints: user.totalPoints,
                existingPoints: existingPoints,
                todayPoints: newTodayPoints,
                zeroPointMatch: user.zeroPointMatch || 0
            }
        });
    } catch (error) {
        console.error('Error deducting points:', error);
        res.status(500).json({ message: error.message });
    }
};

// Update zero point match count
const updateZeroPointMatch = async (req, res) => {
    try {
        const { userId, zeroPointMatch } = req.body;
        
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        user.zeroPointMatch = zeroPointMatch;
        await user.save();
        
        res.json({ 
            success: true, 
            message: `Updated zero point match for ${user.name}`,
            user: {
                id: user._id,
                name: user.name,
                zeroPointMatch: user.zeroPointMatch
            }
        });
    } catch (error) {
        console.error('Error updating zero point match:', error);
        res.status(500).json({ message: error.message });
    }
};

// Bulk award points to multiple users
const bulkAwardPoints = async (req, res) => {
    try {
        const { userIds, points, reason } = req.body;
        const today = getToday();
        
        if (!userIds || !userIds.length || points === undefined || points === null) {
            return res.status(400).json({ message: 'Invalid users or points' });
        }
        
        if (points < 0) {
            return res.status(400).json({ message: 'Points cannot be negative' });
        }
        
        const updatedUsers = [];
        for (const userId of userIds) {
            const user = await User.findById(userId);
            if (user) {
                const currentTodayPoints = user.dailyPoints?.get(today) || 0;
                
                if (!user.dailyPoints) {
                    user.dailyPoints = new Map();
                }
                
                user.dailyPoints.set(today, currentTodayPoints + points);
                user.totalPoints = (user.totalPoints || 0) + points;
                await user.save();
                updatedUsers.push(user.name);
            }
        }
        
        // Create highlight for bulk award
        const highlight = new Highlight({
            title: `🎉 Bonus Points Awarded!`,
            content: `${updatedUsers.length} users have been awarded ${points} points each! ${reason || 'Great participation!'}`,
            createdBy: req.user._id
        });
        await highlight.save();
        
        res.json({ 
            success: true, 
            message: `Awarded ${points} points to ${updatedUsers.length} users`,
            users: updatedUsers
        });
    } catch (error) {
        console.error('Error in bulk award:', error);
        res.status(500).json({ message: error.message });
    }
};

// Reset all points
const resetAllPoints = async (req, res) => {
    try {
        const { confirmation } = req.body;
        
        if (confirmation !== 'CONFIRM_RESET_ALL') {
            return res.status(400).json({ message: 'Confirmation required' });
        }
        
        await User.updateMany({}, { 
            totalPoints: 0, 
            zeroPointMatch: 0,
            dailyPoints: new Map()
        });
        
        const highlight = new Highlight({
            title: `🔄 System Reset`,
            content: `All user points have been reset to 0 by admin`,
            createdBy: req.user._id
        });
        await highlight.save();
        
        res.json({ success: true, message: 'All points have been reset to 0' });
    } catch (error) {
        console.error('Error resetting points:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAllUsersForPointsManagement,
    getPointsStats,
    awardPointsManually,
    deductPointsManually,
    updateZeroPointMatch,
    bulkAwardPoints,
    resetAllPoints
};