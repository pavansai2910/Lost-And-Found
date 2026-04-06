const express = require('express');
const router = express.Router();
const ContactRequest = require('../models/ContactRequest');
const Message = require('../models/Message');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

// Send Contact Request
router.post('/request', authMiddleware, async (req, res) => {
    try {
        const { recipientId, itemId } = req.body;
        
        // Prevent duplicate requests
        const existing = await ContactRequest.findOne({ requester: req.user.id, recipient: recipientId, item: itemId });
        if (existing) {
            return res.status(400).json({ message: 'Request already sent for this item' });
        }

        const request = new ContactRequest({
            requester: req.user.id,
            recipient: recipientId,
            item: itemId
        });
        await request.save();
        res.status(201).json(request);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update Contact Request Status
router.put('/request/:id', authMiddleware, async (req, res) => {
    try {
        const { status } = req.body;
        const request = await ContactRequest.findById(req.params.id);
        
        if (!request) return res.status(404).json({ message: 'Request not found' });
        if (request.recipient.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        request.status = status;
        await request.save();
        res.json(request);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get User's Contact Requests
router.get('/requests', authMiddleware, async (req, res) => {
    try {
        const received = await ContactRequest.find({ recipient: req.user.id }).populate('requester', 'name').populate('item', 'itemName type');
        const sent = await ContactRequest.find({ requester: req.user.id }).populate('recipient', 'name').populate('item', 'itemName type');
        res.json({ received, sent });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Send Message
router.post('/messages', authMiddleware, async (req, res) => {
    try {
        const { receiverId, content, itemId } = req.body;

        // Check if there is an accepted contact request between them
        const requestForward = await ContactRequest.findOne({ requester: req.user.id, recipient: receiverId, status: 'accepted' });
        const requestBackward = await ContactRequest.findOne({ requester: receiverId, recipient: req.user.id, status: 'accepted' });

        if (!requestForward && !requestBackward) {
            return res.status(403).json({ message: 'You must have an accepted contact request to message this user' });
        }

        const msg = new Message({
            sender: req.user.id,
            receiver: receiverId,
            content,
            itemRelated: itemId
        });
        await msg.save();
        res.status(201).json(msg);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get Messages between current user and another user
router.get('/messages/:userId', authMiddleware, async (req, res) => {
    try {
        const otherUserId = req.params.userId;
        const messages = await Message.find({
            $or: [
                { sender: req.user.id, receiver: otherUserId },
                { sender: otherUserId, receiver: req.user.id }
            ]
        }).sort({ timestamp: 1 });
        
        // Mark received messages as read
        await Message.updateMany(
            { sender: otherUserId, receiver: req.user.id, readStatus: false },
            { $set: { readStatus: true } }
        );

        res.json(messages);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get users I have conversations with
router.get('/conversations', authMiddleware, async (req, res) => {
    try {
        // Simple logic: get accepted contact requests
        const connections = await ContactRequest.find({
            $or: [{ requester: req.user.id }, { recipient: req.user.id }],
            status: 'accepted'
        }).populate('requester', 'name').populate('recipient', 'name');
        
        const peers = connections.map(conn => {
            if (conn.requester._id.toString() === req.user.id) return { id: conn.recipient._id, name: conn.recipient.name };
            return { id: conn.requester._id, name: conn.requester.name };
        });
        
        // Deduplicate
        const uniquePeers = Array.from(new Set(peers.map(p => p.id))).map(id => peers.find(p => p.id === id));
        res.json(uniquePeers);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
