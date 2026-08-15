import User from "../models/user.model.js";
import Message from "../models/message.model.js";
import { v2 as cloudinary } from "cloudinary";
import { getReceiverSocketId, io } from "../lib/socket.js";
import mongoose from "mongoose";
import { localDb } from "../lib/localDb.js";

const isDbConnected = () => mongoose.connection.readyState === 1;

export const getUsersForSidebar = async (req, res) => {
    try {
        const loggedInUserId = req.user._id;
        let filteredUsers;
        if (isDbConnected()) {
            filteredUsers = await User.find({ _id: { $ne: loggedInUserId } }).select("-password");
        } else {
            filteredUsers = localDb.getAllOtherUsers(loggedInUserId);
        }
        res.status(200).json(filteredUsers);
    } catch (error) {
        console.error("Error in getUsersForSidebar:", error.message);
        res.status(500).json({ error: "Internal server error" });
    }
};

export const getMessages = async (req, res) => {
    try {
        const { id: userToChatId } = req.params;
        const myId = req.user._id;

        let messages;
        if (isDbConnected()) {
            messages = await Message.find({
                $or: [
                    { senderId: myId, receiverId: userToChatId },
                    { senderId: userToChatId, receiverId: myId },
                ],
            });
        } else {
            messages = localDb.getMessagesBetween(myId, userToChatId);
        }
        res.status(200).json(messages);
    } catch (error) {
        console.log("Error in getMessages controller: ", error.message);
        res.status(500).json({ error: "Internal server error" });
    }
};

export const sendMessage = async (req, res) => {
    try {
        const { text, image } = req.body;
        const { id: receiverId } = req.params;
        const senderId = req.user._id;

        let imageUrl = image || "";
        if (image) {
            try {
                const uploadResponse = await cloudinary.uploader.upload(image);
                imageUrl = uploadResponse.secure_url;
            } catch (err) {
                console.log("Cloudinary image upload fallback to raw image");
            }
        }

        let newMessage;
        if (isDbConnected()) {
            newMessage = new Message({
                senderId,
                receiverId,
                text,
                image: imageUrl,
            });
            await newMessage.save();
        } else {
            newMessage = localDb.createMessage({
                senderId,
                receiverId,
                text,
                image: imageUrl,
            });
        }

        const socketId = getReceiverSocketId(receiverId);
        if (socketId) {
            io.to(socketId).emit("newMessage", newMessage);
        }
        res.status(201).json(newMessage);
    } catch (error) {
        console.log("Error in sendMessage controller: ", error.message);
        res.status(500).json({ error: "Internal server error" });
    }
};
