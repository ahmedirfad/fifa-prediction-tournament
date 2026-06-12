const User = require('../../models/User');
const UserAnswer = require('../../models/UserAnswer');
const bcrypt = require('bcryptjs');

// Get all users (admin only)
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json([]);
    }
};

// Get any user by ID (admin only)
const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findById(id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update any user (admin only)
const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, role, totalPoints } = req.body;
        
        const user = await User.findByIdAndUpdate(
            id,
            { name, email, role, totalPoints },
            { new: true }
        ).select('-password');
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        res.json({ success: true, user });
    } catch (error) {
        console.error('Error updating user:', error);
        res.status(500).json({ message: error.message });
    }
};

// Reset user password (admin only)
const resetUserPassword = async (req, res) => {
    try {
        const { id } = req.params;
        const { password } = req.body;
        
        if (!password || password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }
        
        const hashedPassword = await bcrypt.hash(password, 10);
        await User.findByIdAndUpdate(id, { password: hashedPassword });
        
        res.json({ success: true, message: 'Password reset successfully' });
    } catch (error) {
        console.error('Error resetting password:', error);
        res.status(500).json({ message: error.message });
    }
};

// Delete user (admin only)
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findById(id);
        
        if (user.role === 'admin') {
            return res.status(400).json({ message: 'Cannot delete admin users' });
        }
        
        await User.findByIdAndDelete(id);
        res.json({ success: true, message: 'User deleted successfully' });
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({ message: error.message });
    }
};

// Get any user's bracket image (admin only)
const getUserBracketImage = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findById(id).select('bracketImage');
        res.json({ bracketImage: user?.bracketImage || null });
    } catch (error) {
        console.error('Error fetching user bracket image:', error);
        res.status(500).json({ bracketImage: null });
    }
};

// Get any user's points history (admin only)
const getUserPointsHistory = async (req, res) => {
    try {
        const { id } = req.params;
        const { days = 7 } = req.query;
        
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        
        const answers = await UserAnswer.find({
            userId: id,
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
        console.error('Error fetching user points history:', error);
        res.status(500).json([]);
    }
};

module.exports = {
    getAllUsers,
    getUserById,
    updateUser,
    resetUserPassword,
    deleteUser,
    getUserBracketImage,
    getUserPointsHistory,
};