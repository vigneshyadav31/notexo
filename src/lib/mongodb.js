import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Please add your Mongo URI to .env.local");
}

let isConnected = false;

export const connectDB = async () => {
  if (isConnected) return;
  try {
    const db = await mongoose.connect(MONGODB_URI);
    isConnected = db.connections[0].readyState;
    console.log("MongoDB connected");
  } catch (error) {
     console.error("MongoDB connection error:", error);
    throw new Error("Failed to connect to MongoDB");
  }
};

const MONGODB_URI_ADMIN = process.env.MONGODB_URI_ADMIN;
if (!MONGODB_URI_ADMIN) throw new Error("Please add your Admin Mongo URI to .env.local");

let adminDb; 

export const connectAdminDB = async () => {
  if (adminDb) return adminDb; 
  try {
    adminDb = await mongoose.createConnection(MONGODB_URI_ADMIN, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("MongoDB Admin connected");
    return adminDb;
  } catch (error) {
    console.error("MongoDB Admin connection error:", error);
    throw new Error("Failed to connect to MongoDB Admin");
  }
};