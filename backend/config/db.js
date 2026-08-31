import mongoose from 'mongoose';

/**
 * Connect to MongoDB database
 * Supports local MongoDB or MongoDB Atlas URI from environment variables
 */
export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/taskplanet');
    console.log(`[MongoDB Connected]: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`[MongoDB Connection Error]: ${error.message}`);
    // If running in development without local mongo running, don't crash the server immediately
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
};
