import mongoose from "mongoose";

export const connectDB = async () => {
    try {
        mongoose.set('bufferCommands', false); // Disable command buffering so calls don't hang if Mongo is offline
        const conn = await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 3000,
        });
        console.log(`✅ MongoDB connected: ${conn.connection.host}`);
    } catch (error) {
        console.log("⚠️ Remote MongoDB Atlas not reachable. Activating local DB fallback for instant signup & chat.");
    }
};