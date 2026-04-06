const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Item = require('../models/Item');
const authMiddleware = require('../middleware/authMiddleware');

// Configure Multer for image storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const fileTypes = /jpeg|jpg|png|webp/;
        const extname = fileTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = fileTypes.test(file.mimetype);
        if (extname && mimetype) {
            return cb(null, true);
        } else {
            cb('Error: Images only!');
        }
    }
});

// Create Item
router.post('/', authMiddleware, upload.single('image'), async (req, res) => {
    try {
        const { itemName, description, date, location, zone, type, category, tags } = req.body;

        const newItem = new Item({
            itemName,
            description,
            date,
            location,
            zone: zone || 'Other',
            type,
            category,
            tags: tags ? JSON.parse(tags) : [],
            imageUrl: req.file ? `/uploads/${req.file.filename}` : '',
            user: req.user.id // Get user from auth middleware
        });

        await newItem.save();
        res.status(201).json(newItem);
    } catch (error) {
        console.error('Error creating item:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get Items with filtering
router.get('/', async (req, res) => {
    try {
        const { type, category, tag } = req.query;
        let query = {};

        if (type) query.type = type;
        if (category) query.category = category;
        if (tag) query.tags = { $in: [tag] };

        const items = await Item.find(query).populate('user', 'name email').sort({ createdAt: -1 });
        res.json(items);
    } catch (error) {
        console.error('Error fetching items:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get specific item
router.get('/:id', async (req, res) => {
    try {
        const item = await Item.findById(req.params.id).populate('user', 'name email');
        if (!item) return res.status(404).json({ message: 'Item not found' });
        res.json(item);
    } catch (error) {
        console.error('Error fetching item:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get matches for an item
router.get('/:id/matches', async (req, res) => {
    try {
        const { zone } = req.query;
        const sourceItem = await Item.findById(req.params.id);
        
        if (!sourceItem) {
            return res.status(404).json({ message: 'Item not found' });
        }

        // Search for items of the opposite type in the same category
        const oppositeType = sourceItem.type === 'lost' ? 'found' : 'lost';
        let query = { 
            type: oppositeType, 
            category: sourceItem.category,
            _id: { $ne: sourceItem._id } 
        };
        
        // Optional zone filtering from frontend
        if (zone && zone !== 'All') {
            query.zone = zone;
        }

        const candidateItems = await Item.find(query).populate('user', 'name email');
        
        const { calculateMatchScore } = require('../utils/matchLogic');

        const matchedItems = candidateItems.map(item => {
            const score = calculateMatchScore(sourceItem, item);
            return {
                ...item.toObject(),
                matchScore: score
            };
        })
        .filter(item => item.matchScore > 0.15) // Threshold to filter out very poor matches
        .sort((a, b) => b.matchScore - a.matchScore); // Sort descending

        res.json(matchedItems);
    } catch (error) {
        console.error('Error finding matches:', error);
        res.status(500).json({ message: 'Server error fetching matches' });
    }
});

module.exports = router;
