import mongoose from "mongoose";

const callSchema = new mongoose.Schema(
  {
    callId: {
      type: String,
      required: true,
      unique: true
    },
    callerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    callType: {
      type: String,
      enum: ["voice", "video"],
      default: "voice"
    },
    status: {
      type: String,
      enum: ["answered", "missed", "rejected", "cancelled", "failed"],
      default: "missed"
    },
    startedAt: {
      type: Date,
      default: Date.now
    },
    connectedAt: {
      type: Date
    },
    endedAt: {
      type: Date
    },
    duration: {
      type: Number,
      default: 0
    },
    endReason: {
      type: String,
      default: "completed"
    }
  },
  { timestamps: true }
);

const Call = mongoose.model("Call", callSchema);
export default Call;
