const express = require('express');
const router = express.Router();
const Item = require('../models/Item');
const User = require('../models/User');
const Report = require('../models/Report');
const Message = require('../models/Message');
const authMiddleware = require('../middleware/authMiddleware');

// Middleware to check admin role
const adminMiddleware = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied. Admins only.' });
    }
    next();
};

// Apply auth and admin check to all routes in this file
router.use(authMiddleware);
router.use(adminMiddleware);

// Get platform metrics
router.get('/metrics', async (req, res) => {
    try {
        const totalItems = await Item.countDocuments();
        const recoveredItems = await Item.countDocuments({ status: 'recovered' });
        const totalReports = await Report.countDocuments();
        
        // Active users (lastActive within 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const activeUsersCount = await User.countDocuments({ lastActive: { $gte: thirtyDaysAgo } });

        const messageVolume = await Message.countDocuments();

        res.json({
            totalItems,
            recoveredItems,
            totalReports,
            activeUsersCount,
            messageVolume
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Admin items moderation
router.get('/items', async (req, res) => {
    try {
        const items = await Item.find().populate('user', 'name email').sort({ createdAt: -1 });
        res.json(items);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

router.put('/items/:id', async (req, res) => {
    try {
        const updatedItem = await Item.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedItem);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

router.delete('/items/:id', async (req, res) => {
    try {
        await Item.findByIdAndDelete(req.params.id);
        res.json({ message: 'Item deleted' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Admin reports moderation
router.get('/reports', async (req, res) => {
    try {
        const reports = await Report.find()
            .populate('reporter', 'name email')
            .populate('reportedItem')
            .sort({ createdAt: -1 });
        res.json(reports);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

router.put('/reports/:id', async (req, res) => {
    try {
        const { status } = req.body;
        const report = await Report.findByIdAndUpdate(req.params.id, { status }, { new: true });
        
        if (status === 'resolved' && report.reportedItem) {
            // Unflag the item once resolved
            await Item.findByIdAndUpdate(report.reportedItem, { isFlagged: false });
        }
        
        res.json(report);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
