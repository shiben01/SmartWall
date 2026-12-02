const mongoose = require('mongoose');
const { enableInMemoryFallback } = require('./inMemoryDb');

async function connectDB() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smartwall';

  try {
    console.log(`Connecting to MongoDB at: ${mongoUri}`);
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 2000 // Fast fail to in-memory fallback if daemon is not running
    });
    console.log(`✓ Connected to external MongoDB successfully: ${mongoUri}`);
  } catch (err) {
    console.warn(`Could not connect to external MongoDB (${err.message}).`);
    enableInMemoryFallback();
  }
}

async function disconnectDB() {
  try {
    await mongoose.disconnect();
  } catch (e) {}
}

module.exports = { connectDB, disconnectDB };
