const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
    itemName: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    date: {
        type: Date,
        required: true,
        default: Date.now,
    },
    location: {
        type: String,
        required: true,
    },
    zone: {
        type: String,
        required: true,
        enum: ['North Campus', 'South Campus', 'East Campus', 'West Campus', 'Central', 'Other'],
        default: 'Other'
    },
    imageUrl: {
        type: String,
    },
    type: {
        type: String,
        enum: ['lost', 'found'],
        required: true,
    },
    category: {
        type: String,
        required: true,
        enum: ['electronics', 'documents', 'clothing', 'books', 'accessories', 'other'],
    },
    tags: [{
        type: String,
    }],
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    status: {
        type: String,
        enum: ['active', 'recovered', 'archived'],
        default: 'active'
    },
    isFlagged: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now,
    }
});

module.exports = mongoose.model('Item', itemSchema);
