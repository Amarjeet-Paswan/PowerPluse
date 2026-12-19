
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const createAdmin = async () => {
    try {
        if (
            !process.env.MONGO_URL ||
            !process.env.ADMIN_EMAIL ||
            !process.env.ADMIN_PASSWORD
        ) {
            throw new Error('Required environment variables are missing!');
        }

        await mongoose.connect(process.env.MONGO_URL);

        const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;

        if (Buffer.byteLength(password, 'utf8') > 72) {
            throw new Error('Password exceeds bcrypt 72-byte limit!');
        }

        const existingAdmin = await User.findOne({ email });

        if (existingAdmin) {
            console.log('Admin account already exists!');
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await User.create({
            name: 'PowerPulse Admin',
            email,
            password: hashedPassword,
            role: 'admin'
        });

        console.log('Admin account created successfully!');

    } catch (error) {
        console.error('Admin Creation Error:', error.message);
        process.exitCode = 1;
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    }
};

createAdmin();
