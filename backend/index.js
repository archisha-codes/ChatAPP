import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";
import path from "path";
import fs from "fs";

dotenv.config();

const PORT = process.env.PORT || 3000;
const __dirname = path.resolve();

console.log("🚀 Starting server initialization...");

async function startServer() {
    try {
        // Import socket setup
        console.log("Importing socket...");
        const { server, app } = await import("./src/lib/socket.js");
        console.log("✅ Socket imported");

        // Middleware setup
        console.log("Setting up middleware...");
        app.use(cors({
            origin: (origin, callback) => {
                if (!origin) return callback(null, true);
                return callback(null, true);
            },
            credentials: true,
        }));

        app.use(express.json({ limit: '50mb' }));
        app.use(express.urlencoded({ extended: true, limit: '50mb' }));
        app.use(cookieParser());
        console.log("✅ Middleware configured");

        // Routes setup
        console.log("Setting up routes...");
        const authRoutes = await import("./src/routes/auth.route.js");
        const messageRoutes = await import("./src/routes/message.route.js");
        const callRoutes = await import("./src/routes/call.route.js");
        
        app.use("/api/auth", authRoutes.default);
        app.use("/api/messages", messageRoutes.default);
        app.use("/api/calls", callRoutes.default);
        console.log("✅ Routes mounted");

        // Production static files serving
        if (process.env.NODE_ENV === "production") {
            console.log("Setting up production static files...");
            const distPath1 = path.join(__dirname, "frontend/dist");
            const distPath2 = path.join(__dirname, "../frontend/dist");
            const distPath = fs.existsSync(distPath1) ? distPath1 : distPath2;

            app.use(express.static(distPath));
            
            app.get(/^\/(?!api).*/, (req, res) => {
                res.sendFile(path.join(distPath, "index.html"));
            });
            console.log("✅ Static files configured from:", distPath);
        }

        // Health check endpoint
        app.get("/api/health", (req, res) => {
            res.json({ 
                status: "OK", 
                timestamp: new Date().toISOString(),
                environment: process.env.NODE_ENV || 'development'
            });
        });

        // Start HTTP & Socket server immediately for zero startup delay on Render
        server.listen(PORT, () => {
            console.log();
            console.log("=".repeat(50));
            console.log(`🚀 Server listening instantly on port ${PORT}`);
            console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log("=".repeat(50));
            console.log();
        });

        // Connect to Database asynchronously in background
        console.log("Connecting to database asynchronously...");
        const { connectDB } = await import("./src/lib/db.js");
        connectDB().catch((err) => console.log("Database connection error (fallback active):", err.message));

    } catch (error) {
        console.error("❌ Server startup failed:", error);
        console.error("Stack trace:", error.stack);
        process.exit(1);
    }
}

startServer();
