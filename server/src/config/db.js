import mongoose from 'mongoose';
import { ENV } from './env.js';

let mongodInstance = null;

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  try {
    // Attempt connecting to configured MONGODB_URI first
    const conn = await mongoose.connect(ENV.MONGODB_URI, {
      serverSelectionTimeoutMS: 2500,
    });
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (primaryErr) {
    console.warn(`[Database] Could not connect to primary MongoDB at ${ENV.MONGODB_URI}: ${primaryErr.message}`);
    if (process.env.VERCEL || ENV.NODE_ENV === 'production') {
      throw new Error(`MongoDB connection failed in production: ${primaryErr.message}. Check MONGODB_URI and Atlas Network Access (0.0.0.0/0).`);
    }
    console.warn('[Database] Initializing in-memory Mongo fallback for local dev...');
    try {
      if (!mongodInstance) {
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        mongodInstance = await MongoMemoryServer.create();
      }
      const memoryUri = mongodInstance.getUri();
      const conn = await mongoose.connect(memoryUri);
      console.log(`[Database] In-memory MongoDB Server connected: ${memoryUri}`);
      return conn;
    } catch (memoryErr) {
      console.error('[Database] Failed to initialize in-memory fallback MongoDB:', memoryErr.message);
      throw memoryErr;
    }
  }
};

export const closeDB = async (stopMemoryServer = false) => {
  await mongoose.disconnect();
  if (stopMemoryServer && mongodInstance) {
    await mongodInstance.stop();
    mongodInstance = null;
  }
};
