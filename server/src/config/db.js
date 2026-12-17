import mongoose from 'mongoose';
import { ENV, isWorkersRuntime } from './env.js';

let mongodInstance = null;

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const inWorkers = isWorkersRuntime();
  const isProdOrEdge = inWorkers || process.env.VERCEL || ENV.NODE_ENV === 'production';

  if (
    isProdOrEdge &&
    (!process.env.MONGODB_URI ||
      ENV.MONGODB_URI.includes('127.0.0.1') ||
      ENV.MONGODB_URI.includes('localhost'))
  ) {
    throw new Error(
      'MONGODB_URI secret is missing in Cloudflare Workers (currently falling back to localhost). Add MONGODB_URI in Cloudflare Dashboard -> Workers & Pages -> fromonline -> Settings -> Variables and Secrets, or run: npx wrangler secret put MONGODB_URI'
    );
  }

  try {
    // Attempt connecting to configured MONGODB_URI first
    const conn = await mongoose.connect(ENV.MONGODB_URI, {
      serverSelectionTimeoutMS: inWorkers ? 8000 : 2500,
      maxPoolSize: inWorkers ? 1 : 10,
      minPoolSize: 0,
    });
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (primaryErr) {
    console.warn(`[Database] Could not connect to primary MongoDB: ${primaryErr.message}`);
    if (inWorkers || process.env.VERCEL || ENV.NODE_ENV === 'production') {
      throw new Error(
        `MongoDB connection failed: ${primaryErr.message}. Check MONGODB_URI and Atlas Network Access (0.0.0.0/0).`
      );
    }

    console.warn('[Database] Initializing in-memory Mongo fallback for local Node dev...');
    try {
      if (!mongodInstance) {
        // Construct module name dynamically so Wrangler/esbuild does not bundle mongodb-memory-server into Workers
        const memoryPkg = ['mongodb', 'memory', 'server'].join('-');
        const { MongoMemoryServer } = await import(memoryPkg);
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
