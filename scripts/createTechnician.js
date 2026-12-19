
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const createTechnician = async () => {
    try {
        if (!process.env.MONGO_URL ||
            !process.env.TECHNICIAN_EMAIL ||
            !process.env.TECHNICIAN_PASSWORD) {
            throw new Error('Required environment variables are missing!');
        }

        await mongoose.connect(process.env.MONGO_URL);

        const email = process.env.TECHNICIAN_EMAIL.trim().toLowerCase();
        const password = process.env.TECHNICIAN_PASSWORD;

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            console.log('Technician already exists!');
            return;
        }

        if (Buffer.byteLength(password, 'utf8') > 72) {
            throw new Error('Password exceeds bcrypt 72-byte limit!');
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await User.create({
            name: 'Test Technician',
            email,
            password: hashedPassword,
            role: 'technician',
            building: 'Hostel A'
        });

        console.log('Technician account created successfully!');

    } catch (error) {
        console.error('Error:', error.message);
        process.exitCode = 1;
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    }
};

createTechnician();
