const express = require('express');
const router = express.Router();
const Report = require('../models/Report');
const Item = require('../models/Item');
const authMiddleware = require('../middleware/authMiddleware');

// Report an item
router.post('/report', authMiddleware, async (req, res) => {
    try {
        const { itemId, reason } = req.body;

        const report = new Report({
            reporter: req.user.id,
            reportedItem: itemId,
            reason
        });

        await report.save();

        // Flag the item
        await Item.findByIdAndUpdate(itemId, { isFlagged: true });

        res.status(201).json({ message: 'Report submitted successfully', report });
    } catch (error) {
        console.error('Error reporting item:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
