const mongoose = require('mongoose');
const User = require('./models/User');

const DB_URI = 'mongodb://127.0.0.1:27017/lost-and-found';

const seedAdmin = async () => {
    try {
        await mongoose.connect(DB_URI);
        console.log('Connected to MongoDB for seeding...');

        const adminEmail = 'admin@srmap.edu.in';

        // Remove existing admin if any
        await User.deleteMany({ email: adminEmail });

        const adminUser = new User({
            name: 'System Admin',
            email: adminEmail,
            password: 'Admin@123',
            role: 'admin'
        });

        await adminUser.save();
        console.log('Admin user created successfully!');
        console.log('Email: admin@srmap.edu.in');
        console.log('Password: Admin@123');

        await mongoose.connection.close();
    } catch (error) {
        console.error('Seeding error:', error);
        process.exit(1);
    }
};

seedAdmin();
