const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Register Endpoint
router.post('/register', async (req, res) => {
    try {
        let { name, email, password } = req.body;
        email = email.toLowerCase();

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Validate domain (redundant but safe)
        if (!email.endsWith('@srmap.edu.in')) {
            return res.status(400).json({ message: 'Only @srmap.edu.in emails are allowed' });
        }

        // Create new user (Password hashing omitted for brevity as per plan, but recommended in prod)
        // NOTE: In a real app, use bcrypt to hash passwords!
        const user = new User({
            name,
            email,
            password // Storing plain text for this demo as requested "simple database"
        });

        await user.save();

        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});


// Login Endpoint
router.post('/login', async (req, res) => {
    try {
        let { email, password } = req.body;
        email = email.toLowerCase();

        // Check if user exists
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Validate password (plain text comparison for now)
        if (password !== user.password) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const payload = {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: '2h' });

        // Return success response
        res.json({
            message: 'Login successful',
            token,
            user: payload
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Admin Login Endpoint
router.post('/admin-login', async (req, res) => {
    try {
        let { email, password } = req.body;
        email = email.toLowerCase();

        // Check if user exists
        const user = await User.findOne({ email });
        if (!user) {
            console.log(`Login failure: User not found for email ${email}`);
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Validate role
        if (user.role !== 'admin') {
            console.log(`Login failure: User ${email} has role ${user.role}, not admin`);
            return res.status(403).json({ message: 'Access denied. Administrators only.' });
        }

        // Validate password (plain text comparison for now)
        if (password !== user.password) {
            console.log(`Login failure: Password mismatch for user ${email}`);
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const payload = {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: '10h' });

        // Return success response
        res.json({
            message: 'Admin login successful',
            token,
            user: payload
        });
    } catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Admin Route: Get pending users
router.get('/pending-users', async (req, res) => {
    try {
        // Find users who are not verified and not admins
        const pendingUsers = await User.find({ isVerified: false, role: 'user' }).select('-password');
        res.json(pendingUsers);
    } catch (error) {
        console.error('Error fetching pending users:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Admin Route: Approve a user
router.put('/approve/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.isVerified = true;
        await user.save();

        res.json({ message: 'User approved successfully', user });
    } catch (error) {
        console.error('Error approving user:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
