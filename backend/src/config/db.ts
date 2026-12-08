import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { env } from './env';

let memoryServer: MongoMemoryServer | null = null;
let usingMemoryDb = false;

export async function connectDatabase(): Promise<{ uri: string; isInMemory: boolean }> {
  if (mongoose.connection.readyState === 1) {
    return { uri: mongoose.connection.host, isInMemory: usingMemoryDb };
  }

  try {
    await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 3000,
    });
    usingMemoryDb = false;
    console.log(`[DB] Connected to MongoDB at ${env.mongoUri}`);
    return { uri: env.mongoUri, isInMemory: false };
  } catch (err) {
    if (!env.autoInMemoryFallback) {
      throw err;
    }

    console.warn(
      '[DB] Local MongoDB unavailable; starting embedded MongoMemoryServer for seamless execution...'
    );
    memoryServer = await MongoMemoryServer.create({
      instance: {
        launchTimeout: 30000,
      },
    });
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    usingMemoryDb = true;
    console.log(`[DB] Connected to embedded MongoDB at ${memUri}`);
    return { uri: memUri, isInMemory: true };
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
    usingMemoryDb = false;
  }
}
