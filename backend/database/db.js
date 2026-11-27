const mongoose = require('mongoose');
require('dotenv').config();

let connectionPromise;

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is required. Configure MongoDB Atlas in backend/.env.');
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(uri, {
      autoIndex: process.env.NODE_ENV !== 'production',
      serverSelectionTimeoutMS: 10000,
      maxPoolSize: 10,
    }).then((instance) => {
      console.log(`MongoDB connected: ${instance.connection.host}/${instance.connection.name}`);
      return instance.connection;
    }).catch((error) => {
      connectionPromise = null;
      throw error;
    });
  }
  return connectionPromise;
}

async function disconnectDB() {
  connectionPromise = null;
  await mongoose.disconnect();
}

module.exports = { mongoose, connectDB, disconnectDB };
