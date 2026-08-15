import { Server } from "socket.io";
import http from "http";
import express from "express";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: ["http://localhost:5173", "https://localhost:5173"],
        credentials: true
    }
});

export function getReceiverSocketId(userId) {
    return userSocketMap[userId];
}

const userSocketMap = {};

io.on("connection", (socket) => {
    console.log("A user connected", socket.id);

    const userId = socket.handshake.query.userId;
    if (userId) userSocketMap[userId] = socket.id;

    io.emit("getOnlineUsers", Object.keys(userSocketMap));

    // ─── WebRTC & Call Signaling Event Handlers ──────────────────
    socket.on("call:initiate", (data) => {
        const receiverSocketId = getReceiverSocketId(data.receiverId);
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("call:incoming", data);
        } else {
            socket.emit("call:unavailable", { callId: data.callId, reason: "user_offline" });
        }
    });

    socket.on("call:accept", (data) => {
        const callerSocketId = getReceiverSocketId(data.callerId);
        if (callerSocketId) {
            io.to(callerSocketId).emit("call:accepted", data);
        }
    });

    socket.on("call:reject", (data) => {
        const callerSocketId = getReceiverSocketId(data.callerId);
        if (callerSocketId) {
            io.to(callerSocketId).emit("call:rejected", data);
        }
    });

    socket.on("call:ice-candidate", (data) => {
        const targetSocketId = getReceiverSocketId(data.targetId);
        if (targetSocketId) {
            io.to(targetSocketId).emit("call:ice-candidate", data);
        }
    });

    socket.on("call:end", (data) => {
        const targetSocketId = getReceiverSocketId(data.targetId);
        if (targetSocketId) {
            io.to(targetSocketId).emit("call:ended", data);
        }
    });

    socket.on("disconnect", () => {
        console.log("A user disconnected", socket.id);
        delete userSocketMap[userId];
        io.emit("getOnlineUsers", Object.keys(userSocketMap));
    });
});

export { io, app, server };