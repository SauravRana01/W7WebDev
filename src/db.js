const mongoose = require('mongoose');
const config = require('./config');

async function connectDatabase() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(config.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
    autoIndex: config.NODE_ENV !== 'production'
  });
  console.info('MongoDB connected');
}

module.exports = { connectDatabase };
