const mongoose = require('mongoose');
const config = require('../config');
const logger = require('../logger/logger');

async function connectMongo() {
  try {
    await mongoose.connect(config.mongodbUri);
    logger.info(`MongoDB connected: ${config.mongodbUri}`);
  } catch (error) {
    logger.error(`MongoDB connection failed: ${error.message}`);
    throw error;
  }
}

module.exports = { connectMongo };
