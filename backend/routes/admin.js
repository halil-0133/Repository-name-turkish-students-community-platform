const express = require('express');
const User = require('../models/User');
const Event = require('../models/Event');
const auth = require('../middleware/auth');
const adminCheck = require('../middleware/adminCheck');
const router = express.Router();

// Get all users (admin only)
router.get('/users', auth, adminCheck, async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.json({
            success: true,
            count: users.length,
            users: users
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Get user statistics (admin only)
router.get('/stats', auth, adminCheck, async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalEvents = await Event.countDocuments();
        const activeEvents = await Event.countDocuments({ isActive: true });
        
        res.json({
            success: true,
            stats: {
                totalUsers,
                totalEvents,
                activeEvents
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
