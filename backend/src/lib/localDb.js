import fs from "fs";
import path from "path";
import crypto from "crypto";

const DB_FILE = path.resolve(process.cwd(), "backend_local_db.json");

const initialData = {
  users: [],
  messages: [],
  calls: []
};

function readDb() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
      return initialData;
    }
    const content = fs.readFileSync(DB_FILE, "utf-8");
    const parsed = JSON.parse(content);
    if (!parsed.calls) parsed.calls = [];
    return parsed;
  } catch (err) {
    return initialData;
  }
}

function writeDb(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Local DB write error:", err);
  }
}

export const localDb = {
  findUserByEmail: (email) => {
    const data = readDb();
    return data.users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  },

  findUserById: (id) => {
    const data = readDb();
    const user = data.users.find(u => String(u._id) === String(id));
    if (!user) return null;
    const { password, ...rest } = user;
    return rest;
  },

  getAllOtherUsers: (loggedInUserId) => {
    const data = readDb();
    return data.users
      .filter(u => String(u._id) !== String(loggedInUserId))
      .map(({ password, ...rest }) => rest);
  },

  createUser: ({ fullName, email, password }) => {
    const data = readDb();
    const newUser = {
      _id: crypto.randomBytes(12).toString("hex"),
      fullName,
      email,
      password,
      profilePic: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    data.users.push(newUser);
    writeDb(data);
    return newUser;
  },

  updateUserProfilePic: (userId, profilePic) => {
    const data = readDb();
    const index = data.users.findIndex(u => String(u._id) === String(userId));
    if (index === -1) return null;
    data.users[index].profilePic = profilePic;
    data.users[index].updatedAt = new Date().toISOString();
    writeDb(data);
    const { password, ...rest } = data.users[index];
    return rest;
  },

  getMessagesBetween: (userA, userB) => {
    const data = readDb();
    return data.messages.filter(m => 
      (String(m.senderId) === String(userA) && String(m.receiverId) === String(userB)) ||
      (String(m.senderId) === String(userB) && String(m.receiverId) === String(userA))
    );
  },

  createMessage: ({ senderId, receiverId, text, image }) => {
    const data = readDb();
    const newMsg = {
      _id: crypto.randomBytes(12).toString("hex"),
      senderId,
      receiverId,
      text: text || "",
      image: image || "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    data.messages.push(newMsg);
    writeDb(data);
    return newMsg;
  },

  createCallRecord: ({ callId, callerId, receiverId, callType, status = "missed" }) => {
    const data = readDb();
    const existingIndex = data.calls.findIndex(c => c.callId === callId);
    if (existingIndex !== -1) return data.calls[existingIndex];

    const newCall = {
      _id: crypto.randomBytes(12).toString("hex"),
      callId,
      callerId,
      receiverId,
      callType: callType || "voice",
      status,
      startedAt: new Date().toISOString(),
      connectedAt: null,
      endedAt: null,
      duration: 0,
      endReason: "completed"
    };

    data.calls.push(newCall);
    writeDb(data);
    return newCall;
  },

  updateCallRecord: ({ callId, status, connectedAt, endedAt, duration, endReason }) => {
    const data = readDb();
    const call = data.calls.find(c => c.callId === callId);
    if (!call) return null;

    if (status) call.status = status;
    if (connectedAt) call.connectedAt = connectedAt;
    if (endedAt) call.endedAt = endedAt;
    if (typeof duration === "number") call.duration = duration;
    if (endReason) call.endReason = endReason;

    writeDb(data);
    return call;
  },

  getCallsForUser: (userId) => {
    const data = readDb();
    return data.calls
      .filter(c => String(c.callerId) === String(userId) || String(c.receiverId) === String(userId))
      .map(c => {
        const caller = data.users.find(u => String(u._id) === String(c.callerId));
        const receiver = data.users.find(u => String(u._id) === String(c.receiverId));
        return {
          ...c,
          callerId: caller ? { _id: caller._id, fullName: caller.fullName, profilePic: caller.profilePic } : c.callerId,
          receiverId: receiver ? { _id: receiver._id, fullName: receiver.fullName, profilePic: receiver.profilePic } : c.receiverId
        };
      })
      .sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt));
  }
};
