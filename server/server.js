import 'dotenv/config';
import app from './app.js';
import connectDB from './config/db.js';
import checkServiceStatus from './utils/serviceStatus.js';
import logger from './utils/logger.js';

// Load environment configurations (handled by import 'dotenv/config')

const port = process.env.PORT || 5000;

/**
 * Bootstrap the FemWell AI application.
 */
const startServer = async () => {
  try {
    // 1. Establish Database Connection
    await connectDB();

    // 2. Perform and Log Boot-time Service Status Checks
    checkServiceStatus();

    // 3. Listen on Port
    app.listen(port, () => {
      logger.info(
        `FemWell AI Server successfully booted on port ${port} in [${process.env.NODE_ENV || 'development'}] mode.`
      );
    });
  } catch (error) {
    logger.error('Server failed to start:', error.message);
    process.exit(1);
  }
};

startServer();

