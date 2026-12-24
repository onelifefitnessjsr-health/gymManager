import 'dotenv/config';
import mongoose from 'mongoose';
import { productionTarget } from '../services/adminSetup.js';

mongoose.set('strictQuery', true);
let connecting;

export function runtimeDatabase(env) {
  if (env.NODE_ENV === 'production') {
    const target = productionTarget(env);
    if (target && /^[a-f0-9]{24}$/.test(env.GYM_ID || '') &&
        Buffer.byteLength(env.JWT_SECRET?.trim() || '') >= 32) return target.db;
  } else if (env.NODE_ENV === 'development' && !env.VERCEL && env.JWT_SECRET &&
      /^mongodb:\/\/(localhost|127\.0\.0\.1):\d+\/[\w-]+$/.test(env.MONGO_URI)) {
    return new URL(env.MONGO_URI).pathname.slice(1);
  }
  throw new Error('Check API mode, database, gym and session configuration.');
}

export default async function connectDB() {
  const dbName = runtimeDatabase(process.env);
  if (mongoose.connection.readyState === 1 && mongoose.connection.name === dbName) return mongoose;
  if (!connecting) {
    connecting = mongoose.connect(process.env.MONGO_URI, {
      dbName, ...(process.env.NODE_ENV === 'production' && { tls: true }),
      bufferCommands: false, serverSelectionTimeoutMS: 10000
    }).finally(() => { connecting = undefined; });
  }
  return connecting;
}
