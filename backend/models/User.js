const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    familyCode: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    totalPoints: { type: Number, default: 0 },
    zeroPointMatch: { type: Number, default: 0 },
    dailyPoints: {                              // ← ADD THIS FIELD
        type: Map,
        of: Number,
        default: new Map()
    },
    lastPointsUpdate: { type: Date, default: null }, // ← ADD THIS (optional)
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
    lastLogin: { type: Date, default: null },
    // Profile fields
    favoriteNation: { type: String, default: '' },
    phone: { type: String, default: '' },
    bio: { type: String, default: '' },
    profilePhoto: { type: String, default: '' },
    // Bracket image (base64 string)
    bracketImage: { type: String, default: null },
});

// Add comparePassword method
userSchema.methods.comparePassword = async function(password) {
    return await bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', userSchema);