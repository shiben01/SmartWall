const mongoose = require('mongoose');
const { enableInMemoryFallback } = require('./inMemoryDb');

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
  if (isServerless && !process.env.MONGODB_URI) {
    console.warn('No MONGODB_URI configured in serverless environment; using in-memory database.');
    enableInMemoryFallback();
    return;
  }

  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smartwall';

  try {
    console.log(`Connecting to MongoDB at: ${mongoUri}`);
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: process.env.MONGODB_URI ? 5000 : 2000 // Fast fail to in-memory fallback if local daemon is not running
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
