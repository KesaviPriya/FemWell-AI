import mongoose from 'mongoose';
import logger from '../utils/logger.js';

/**
 * Connect to MongoDB.
 */
export const connectDB = async () => {
  try {
    const dbUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/femwell';
    
    mongoose.connection.on('connected', () => {
      logger.info('Database connection established successfully.');
    });

    mongoose.connection.on('error', (err) => {
      logger.error('Database connection error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('Database disconnected.');
    });

    await mongoose.connect(dbUri);
  } catch (error) {
    logger.error('Failed to connect to database on boot:', error.message);
    process.exit(1);
  }
};

export default connectDB;
