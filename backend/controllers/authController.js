const User = require('../models/User');
const bcrypt = require('bcryptjs');  // ← Make sure this is imported

// Register user
const register = async (req, res) => {
    console.log('📝 Register request:', req.body.email);
    
    try {
        const { name, email, password, familyCode } = req.body;
        
        if (!name || !email || !password || !familyCode) {
            return res.status(400).json({ message: 'All fields required' });
        }
        
        if (familyCode !== process.env.FAMILY_CODE) {
            return res.status(400).json({ message: 'Invalid family code' });
        }
        
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }
        
        // Hash password before saving
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const user = new User({ 
            name, 
            email, 
            password: hashedPassword,  // ← Save hashed password
            familyCode 
        });
        
        await user.save();
        
        res.status(201).json({
            success: true,
            user: {
                id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            totalPoints: user.totalPoints,
            favoriteNation: user.favoriteNation,
            phone: user.phone,
            bio: user.bio,
            profilePhoto: user.profilePhoto,
            },
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ message: error.message });
    }
};

// Login user
const login = async (req, res) => {
    console.log('🔐 Login request:', req.body.email);
    
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password required' });
        }
        
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        
        // Compare password using bcrypt directly (since method might not exist)
        const isMatch = await bcrypt.compare(password, user.password);
        
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        
        user.lastLogin = new Date();
        await user.save();
        
        res.json({
            success: true,
            user: {
                id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            totalPoints: user.totalPoints,
            favoriteNation: user.favoriteNation,
            phone: user.phone,
            bio: user.bio,
            profilePhoto: user.profilePhoto,
            },
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = { register, login };