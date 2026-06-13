const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        global.mongoConnected = true;
    } catch (error) {
        if (error.message.includes('authentication failed') || error.message.includes('bad auth')) {
            console.error(`MongoDB Auth Error: Your credentials for MongoDB appear to be incorrect. Please check MONGO_URI in .env.`);
        } else {
            console.error(`MongoDB Error: ${error.message}. Switching to In-Memory Mode.`);
        }
        global.mongoConnected = false;
        // process.exit(1); // Do not crash
    }
};

module.exports = connectDB;
