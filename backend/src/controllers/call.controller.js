import Call from "../models/call.model.js";
import mongoose from "mongoose";
import { localDb } from "../lib/localDb.js";

const isDbConnected = () => mongoose.connection.readyState === 1;

export const createCall = async (req, res) => {
  try {
    const { callId, receiverId, callType } = req.body;
    const callerId = req.user._id;

    if (!callId || !receiverId) {
      return res.status(400).json({ message: "callId and receiverId are required" });
    }

    if (isDbConnected()) {
      let call = await Call.findOne({ callId });
      if (!call) {
        call = new Call({
          callId,
          callerId,
          receiverId,
          callType: callType || "voice",
          status: "missed"
        });
        await call.save();
      }
      return res.status(201).json(call);
    } else {
      const call = localDb.createCallRecord({
        callId,
        callerId,
        receiverId,
        callType,
        status: "missed"
      });
      return res.status(201).json(call);
    }
  } catch (error) {
    console.error("Error in createCall controller:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const updateCall = async (req, res) => {
  try {
    const { callId, status, connectedAt, endedAt, duration, endReason } = req.body;

    if (!callId) {
      return res.status(400).json({ message: "callId is required" });
    }

    if (isDbConnected()) {
      const updateData = {};
      if (status) updateData.status = status;
      if (connectedAt) updateData.connectedAt = connectedAt;
      if (endedAt) updateData.endedAt = endedAt;
      if (typeof duration === "number") updateData.duration = duration;
      if (endReason) updateData.endReason = endReason;

      const updatedCall = await Call.findOneAndUpdate(
        { callId },
        { $set: updateData },
        { new: true }
      );
      return res.status(200).json(updatedCall);
    } else {
      const updatedCall = localDb.updateCallRecord({
        callId,
        status,
        connectedAt,
        endedAt,
        duration,
        endReason
      });
      return res.status(200).json(updatedCall);
    }
  } catch (error) {
    console.error("Error in updateCall controller:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getCallHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    if (isDbConnected()) {
      const calls = await Call.find({
        $or: [{ callerId: userId }, { receiverId: userId }]
      })
        .populate("callerId", "fullName profilePic email")
        .populate("receiverId", "fullName profilePic email")
        .sort({ startedAt: -1 });

      return res.status(200).json(calls);
    } else {
      const calls = localDb.getCallsForUser(userId);
      return res.status(200).json(calls);
    }
  } catch (error) {
    console.error("Error in getCallHistory controller:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};
