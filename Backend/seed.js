const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
// Note: We'll use direct collection access for other models if needed to avoid dependency issues in this quick script
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/slimacrm';

const seed = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB for seeding...');

        // 1. Create Admin User
        const adminEmail = 'admin@LTA.com';
        const existingAdmin = await User.findOne({ email: adminEmail });

        let adminId;
        if (!existingAdmin) {
            const hashedPassword = await bcrypt.hash('admin12345678', 10);
            const admin = new User({
                username: 'admin',
                email: adminEmail,
                password: hashedPassword,
                firstName: 'Super',
                lastName: 'Admin',
                role: 'admin',
                isVerified: true
            });
            const savedAdmin = await admin.save();
            adminId = savedAdmin._id;
            console.log('Admin user created: admin@LTA.com / admin12345678');
        } else {
            adminId = existingAdmin._id;
            console.log('Admin user already exists.');
        }

        // 2. Add Dummy Stats Data (OmraBookings, etc.)
        // We'll insert directly to collections to avoid bringing in all models
        const omraBookingsCol = mongoose.connection.collection('omrabookings');
        const count = await omraBookingsCol.countDocuments();

        if (count === 0) {
            await omraBookingsCol.insertMany([
                {
                    user: adminId,
                    customerName: 'Test Customer 1',
                    totalAmount: 5000,
                    totalCredit: 1000,
                    status: 'accepted',
                    type: 'omra',
                    createdAt: new Date()
                },
                {
                    user: adminId,
                    customerName: 'Test Customer 2',
                    totalAmount: 3500,
                    totalCredit: 0,
                    status: 'accepted',
                    type: 'hajj',
                    createdAt: new Date()
                }
            ]);
            console.log('Added dummy bookings.');
        }

        console.log('Seeding complete!');
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
};

seed();
