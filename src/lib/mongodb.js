import mongoose from "mongoose";
import { runDatabaseCleanup } from "@/lib/db/cleanup";

let cached = global.mongoose;
let cleanupRan = false;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

export const connectDB = async () => {
  if (cached.conn) return cached.conn;

  const MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    throw new Error("Please add your MONGODB_URI to .env");
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 5000, // fail fast instead of 30s default
        connectTimeoutMS: 5000,
      })
      .then((m) => {
        // MongoDB connected (silent in production)
        return m;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  if (!cleanupRan) {
    cleanupRan = true;
    runDatabaseCleanup().catch(console.error);
  }

  return cached.conn;
};
