
const mongoose = require('mongoose');

const connectDB = async () => {

    if (!process.env.MONGO_URL) {
        throw new Error('MONGO_URL is missing from the .env file!');
    }

    try {
        await mongoose.connect(process.env.MONGO_URL, {
            serverSelectionTimeoutMS: 10000
        });

        console.log('MongoDB Connected Successfully!');

    } catch (error) {
        console.error('Database Connection Failed:', error.message);
        throw error;
    }
};

module.exports = connectDB;
