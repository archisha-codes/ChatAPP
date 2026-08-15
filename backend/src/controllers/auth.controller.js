import { generateToken } from "../lib/utils.js";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import cloudinary from "../lib/cloudinary.js";
import mongoose from "mongoose";
import { localDb } from "../lib/localDb.js";

const isDbConnected = () => mongoose.connection.readyState === 1;

export const signup = async (req, res) => {
    const { fullName, email, password } = req.body;
    try {
        if (!fullName || !email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }
        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        if (isDbConnected()) {
            const user = await User.findOne({ email });
            if (user) return res.status(400).json({ message: "Email already exists" });

            const newUser = new User({
                fullName,
                email,
                password: hashedPassword
            });

            await newUser.save();
            generateToken(newUser._id, res);

            return res.status(201).json({
                _id: newUser._id,
                fullName: newUser.fullName,
                email: newUser.email,
                profilePic: newUser.profilePic
            });
        } else {
            // Local DB fallback
            const existingUser = localDb.findUserByEmail(email);
            if (existingUser) return res.status(400).json({ message: "Email already exists" });

            const newUser = localDb.createUser({
                fullName,
                email,
                password: hashedPassword
            });

            generateToken(newUser._id, res);

            return res.status(201).json({
                _id: newUser._id,
                fullName: newUser.fullName,
                email: newUser.email,
                profilePic: newUser.profilePic
            });
        }
    } catch (error) {
        console.log("Error in signup controller:", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

export const login = async (req, res) => {
    const { email, password } = req.body;
    try {
        let user;
        if (isDbConnected()) {
            user = await User.findOne({ email });
        } else {
            user = localDb.findUserByEmail(email);
        }

        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (!isPasswordCorrect) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        generateToken(user._id, res);

        res.status(200).json({
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            profilePic: user.profilePic
        });
    } catch (error) {
        console.log("Error in login controller:", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

export const logout = (req, res) => {
    try {
        res.cookie("jwt", "", {
            maxAge: 0,
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV !== "development"
        });
        res.status(200).json({ message: "Logged out successfully" });
    } catch (error) {
        console.log("Error in logout controller:", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const { profilePic } = req.body;
        const userId = req.user?._id;

        if (!userId) {
            return res.status(401).json({ message: "Unauthorized user" });
        }

        if (!profilePic) {
            return res.status(400).json({ message: "Profile picture is required" });
        }

        let imageUrl = profilePic;
        try {
            const uploadResponse = await cloudinary.uploader.upload(profilePic, {
                folder: "profile_pics"
            });
            imageUrl = uploadResponse.secure_url;
        } catch (err) {
            console.log("Cloudinary upload fallback to raw base64");
        }

        if (isDbConnected()) {
            const updatedUser = await User.findByIdAndUpdate(
                userId,
                { profilePic: imageUrl },
                { new: true }
            );
            if (!updatedUser) {
                return res.status(404).json({ message: "User not found" });
            }
            return res.status(200).json(updatedUser);
        } else {
            const updatedUser = localDb.updateUserProfilePic(userId, imageUrl);
            if (!updatedUser) {
                return res.status(404).json({ message: "User not found" });
            }
            return res.status(200).json(updatedUser);
        }
    } catch (error) {
        console.error("Error in updateProfile:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const checkAuth = (req, res) => {
    try {
        res.status(200).json(req.user);
    } catch (error) {
        console.log("Error in checkAuth controller:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};