import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";

// Web Audio API Digital Ringtone Synthesizer
function createRingtonePlayer() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    const ctx = new AudioCtx();
    let isPlaying = true;

    const playChimeSequence = () => {
      if (!isPlaying || ctx.state === "closed") return;
      const now = ctx.currentTime;

      // Two dual-tone chimes for incoming WhatsApp ringtone
      [0, 0.4].forEach((delay) => {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc1.type = "sine";
        osc2.type = "sine";
        osc1.frequency.setValueAtTime(440, now + delay);
        osc2.frequency.setValueAtTime(880, now + delay);

        gain.gain.setValueAtTime(0.12, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.35);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);

        osc1.start(now + delay);
        osc2.start(now + delay);
        osc1.stop(now + delay + 0.35);
        osc2.stop(now + delay + 0.35);
      });
    };

    if (ctx.state === "suspended") {
      ctx.resume();
    }

    playChimeSequence();
    const intervalId = setInterval(playChimeSequence, 2200);

    return {
      stop: () => {
        isPlaying = false;
        clearInterval(intervalId);
        if (ctx.state !== "closed") {
          ctx.close().catch(() => {});
        }
      }
    };
  } catch (err) {
    console.warn("Ringtone player error:", err);
    return null;
  }
}

const RTC_CONFIG = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" }
  ]
};

export const useCallStore = create((set, get) => ({
  callState: "IDLE", // IDLE | CALLING | RINGING | CONNECTING | CONNECTED | ENDED | REJECTED | MISSED
  activeCall: null,
  localStream: null,
  remoteStream: null,
  peerConnection: null,
  callDuration: 0,
  isMuted: false,
  isVideoOn: true,
  ringtoneInstance: null,
  callHistory: [],
  isLoadingHistory: false,
  timerInterval: null,
  timeoutTimer: null,

  // ─── Initialize Outgoing Call ─────────────────────────────────
  initiateCall: async (targetUser, type = "voice") => {
    const authUser = useAuthStore.getState().authUser;
    const socket = useAuthStore.getState().socket;

    if (!authUser || !targetUser) return;
    if (!socket || !socket.connected) {
      return toast.error("Network socket disconnected");
    }

    const callId = "call_" + Date.now() + "_" + Math.random().toString(36).substr(2, 6);

    try {
      // 1. Get user media (microphone / camera)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: type === "video",
        audio: true
      });

      // 2. Create WebRTC Peer Connection
      const pc = new RTCPeerConnection(RTC_CONFIG);
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      // Handle ICE Candidates
      pc.onicecandidate = (event) => {
        if (event.candidate && socket) {
          socket.emit("call:ice-candidate", {
            targetId: targetUser._id,
            candidate: event.candidate
          });
        }
      };

      // Handle Remote Stream Track
      const remoteStream = new MediaStream();
      pc.ontrack = (event) => {
        event.streams[0].getTracks().forEach((t) => remoteStream.addTrack(t));
        set({ remoteStream });
      };

      // Create SDP Offer
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      const activeCall = {
        callId,
        caller: authUser,
        receiver: targetUser,
        type,
        isCaller: true,
        startedAt: new Date()
      };

      set({
        callState: "CALLING",
        activeCall,
        localStream: stream,
        peerConnection: pc,
        callDuration: 0,
        isMuted: false,
        isVideoOn: type === "video"
      });

      // 3. Log Call in DB as 'missed' initially
      axiosInstance.post("/calls/create", {
        callId,
        receiverId: targetUser._id,
        callType: type
      }).catch((err) => console.log("DB call log error:", err));

      // 4. Send Socket.IO Signal to Receiver
      socket.emit("call:initiate", {
        callId,
        callerId: authUser._id,
        callerName: authUser.fullName,
        callerPic: authUser.profilePic,
        receiverId: targetUser._id,
        callType: type,
        offer
      });

      // 5. 30-Second Timeout if receiver doesn't answer
      const timeoutTimer = setTimeout(() => {
        if (get().callState === "CALLING" || get().callState === "RINGING") {
          toast("No answer from " + (targetUser.fullName || "user"), { icon: "📞" });
          get().endCall("missed");
        }
      }, 30000);

      set({ timeoutTimer });
    } catch (err) {
      console.error("Initiate call media error:", err);
      toast.error("Microphone or camera access denied");
      get().resetCallState();
    }
  },

  // ─── Accept Incoming Call ────────────────────────────────────
  acceptCall: async () => {
    const { activeCall, ringtoneInstance, timeoutTimer } = get();
    const socket = useAuthStore.getState().socket;

    if (!activeCall || get().callState !== "RINGING") return;

    if (ringtoneInstance) {
      ringtoneInstance.stop();
      set({ ringtoneInstance: null });
    }

    if (timeoutTimer) {
      clearTimeout(timeoutTimer);
      set({ timeoutTimer: null });
    }

    set({ callState: "CONNECTING" });

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: activeCall.type === "video",
        audio: true
      });

      const pc = new RTCPeerConnection(RTC_CONFIG);
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      pc.onicecandidate = (event) => {
        if (event.candidate && socket) {
          socket.emit("call:ice-candidate", {
            targetId: activeCall.caller._id,
            candidate: event.candidate
          });
        }
      };

      const remoteStream = new MediaStream();
      pc.ontrack = (event) => {
        event.streams[0].getTracks().forEach((t) => remoteStream.addTrack(t));
        set({ remoteStream });
      };

      // Set Remote Offer SDP
      await pc.setRemoteDescription(new RTCSessionDescription(activeCall.offer));

      // Create Answer SDP
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      set({
        localStream: stream,
        peerConnection: pc
      });

      // Send Accept Signal
      socket.emit("call:accept", {
        callId: activeCall.callId,
        callerId: activeCall.caller._id,
        answer
      });

      // Update Call DB
      axiosInstance.put("/calls/update", {
        callId: activeCall.callId,
        status: "answered",
        connectedAt: new Date()
      }).catch((err) => console.log("DB call update error:", err));

      // Start Connection & Timer
      get().startCallTimer();
      set({ callState: "CONNECTED" });
    } catch (err) {
      console.error("Accept call error:", err);
      toast.error("Failed to connect call");
      get().endCall("failed");
    }
  },

  // ─── Reject Incoming Call ────────────────────────────────────
  rejectCall: () => {
    const { activeCall, ringtoneInstance, timeoutTimer } = get();
    const socket = useAuthStore.getState().socket;

    if (ringtoneInstance) {
      ringtoneInstance.stop();
      set({ ringtoneInstance: null });
    }

    if (timeoutTimer) {
      clearTimeout(timeoutTimer);
      set({ timeoutTimer: null });
    }

    if (activeCall && socket) {
      socket.emit("call:reject", {
        callId: activeCall.callId,
        callerId: activeCall.caller._id,
        reason: "user_rejected"
      });

      axiosInstance.put("/calls/update", {
        callId: activeCall.callId,
        status: "rejected",
        endedAt: new Date(),
        endReason: "rejected"
      }).catch((err) => console.log("DB update error:", err));
    }

    set({ callState: "REJECTED" });
    setTimeout(() => get().resetCallState(), 1500);
  },

  // ─── End / Cancel Call ───────────────────────────────────────
  endCall: (endReason = "completed") => {
    const { activeCall, peerConnection, localStream, ringtoneInstance, timeoutTimer, timerInterval, callDuration } = get();
    const socket = useAuthStore.getState().socket;

    if (ringtoneInstance) {
      ringtoneInstance.stop();
      set({ ringtoneInstance: null });
    }

    if (timeoutTimer) {
      clearTimeout(timeoutTimer);
      set({ timeoutTimer: null });
    }

    if (timerInterval) {
      clearInterval(timerInterval);
      set({ timerInterval: null });
    }

    if (activeCall && socket) {
      const targetId = activeCall.isCaller ? activeCall.receiver._id : activeCall.caller._id;
      socket.emit("call:end", {
        callId: activeCall.callId,
        targetId,
        reason: endReason
      });

      const finalStatus =
        endReason === "rejected" ? "rejected" :
        endReason === "missed" ? "missed" :
        callDuration > 0 ? "answered" : "cancelled";

      axiosInstance.put("/calls/update", {
        callId: activeCall.callId,
        status: finalStatus,
        endedAt: new Date(),
        duration: callDuration,
        endReason
      }).catch((err) => console.log("DB call end update error:", err));
    }

    if (peerConnection) {
      peerConnection.close();
    }

    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
    }

    set({ callState: "ENDED" });
    setTimeout(() => get().resetCallState(), 1200);
  },

  // ─── Start Call Duration Timer ──────────────────────────────
  startCallTimer: () => {
    const existing = get().timerInterval;
    if (existing) clearInterval(existing);

    set({ callDuration: 0 });
    const timerInterval = setInterval(() => {
      set((state) => ({ callDuration: state.callDuration + 1 }));
    }, 1000);

    set({ timerInterval });
  },

  // ─── Reset Call State Machine ───────────────────────────────
  resetCallState: () => {
    const { peerConnection, localStream, ringtoneInstance, timeoutTimer, timerInterval } = get();

    if (ringtoneInstance) ringtoneInstance.stop();
    if (timeoutTimer) clearTimeout(timeoutTimer);
    if (timerInterval) clearInterval(timerInterval);

    if (peerConnection) peerConnection.close();
    if (localStream) localStream.getTracks().forEach((t) => t.stop());

    set({
      callState: "IDLE",
      activeCall: null,
      localStream: null,
      remoteStream: null,
      peerConnection: null,
      callDuration: 0,
      isMuted: false,
      isVideoOn: true,
      ringtoneInstance: null,
      timerInterval: null,
      timeoutTimer: null
    });
  },

  // ─── Toggle Microphone Mute ─────────────────────────────────
  toggleMute: () => {
    const { localStream, isMuted } = get();
    const nextState = !isMuted;
    set({ isMuted: nextState });

    if (localStream) {
      localStream.getAudioTracks().forEach((track) => {
        track.enabled = !nextState;
      });
    }
  },

  // ─── Toggle Camera On/Off ────────────────────────────────────
  toggleCamera: () => {
    const { localStream, isVideoOn } = get();
    const nextState = !isVideoOn;
    set({ isVideoOn: nextState });

    if (localStream) {
      localStream.getVideoTracks().forEach((track) => {
        track.enabled = nextState;
      });
    }
  },

  // ─── Register Global Socket Call Signaling Listeners ─────────
  subscribeToCallSocket: () => {
    const socket = useAuthStore.getState().socket;
    if (!socket) return;

    // Remove existing to avoid duplicate listeners
    socket.off("call:incoming");
    socket.off("call:accepted");
    socket.off("call:rejected");
    socket.off("call:ice-candidate");
    socket.off("call:ended");
    socket.off("call:unavailable");

    // 1. Incoming Call Signal
    socket.on("call:incoming", (data) => {
      if (get().callState !== "IDLE") {
        // Already on another call
        socket.emit("call:reject", { callId: data.callId, callerId: data.callerId, reason: "busy" });
        return;
      }

      const ringtoneInstance = createRingtonePlayer();

      set({
        callState: "RINGING",
        activeCall: {
          callId: data.callId,
          caller: { _id: data.callerId, fullName: data.callerName, profilePic: data.callerPic },
          receiver: useAuthStore.getState().authUser,
          type: data.callType,
          offer: data.offer,
          isCaller: false,
          startedAt: new Date()
        },
        ringtoneInstance
      });

      // 30s timeout on receiver side as well
      const timeoutTimer = setTimeout(() => {
        if (get().callState === "RINGING") {
          if (get().ringtoneInstance) get().ringtoneInstance.stop();
          get().resetCallState();
        }
      }, 30000);

      set({ timeoutTimer });
    });

    // 2. Caller receives Accept Signal
    socket.on("call:accepted", async (data) => {
      const { peerConnection } = get();
      if (get().callState !== "CALLING" && get().callState !== "RINGING") return;

      toast.success("Call connected");
      set({ callState: "CONNECTING" });

      if (peerConnection && data.answer) {
        try {
          await peerConnection.setRemoteDescription(new RTCSessionDescription(data.answer));
          get().startCallTimer();
          set({ callState: "CONNECTED" });
        } catch (err) {
          console.error("Set remote description error:", err);
          get().endCall("failed");
        }
      }
    });

    // 3. Caller receives Reject Signal
    socket.on("call:rejected", (data) => {
      toast.error("Call declined");
      set({ callState: "REJECTED" });
      setTimeout(() => get().resetCallState(), 1500);
    });

    // 4. ICE Candidate Exchange
    socket.on("call:ice-candidate", async (data) => {
      const { peerConnection } = get();
      if (peerConnection && data.candidate) {
        try {
          await peerConnection.addIceCandidate(new RTCIceCandidate(data.candidate));
        } catch (err) {
          console.error("ICE candidate error:", err);
        }
      }
    });

    // 5. Peer Ended Call
    socket.on("call:ended", (data) => {
      toast("Call ended", { icon: "📞" });
      get().resetCallState();
    });

    // 6. User Unavailable / Offline
    socket.on("call:unavailable", (data) => {
      toast.error("User is offline or unavailable");
      get().resetCallState();
    });
  },

  unsubscribeFromCallSocket: () => {
    const socket = useAuthStore.getState().socket;
    if (socket) {
      socket.off("call:incoming");
      socket.off("call:accepted");
      socket.off("call:rejected");
      socket.off("call:ice-candidate");
      socket.off("call:ended");
      socket.off("call:unavailable");
    }
  },

  // ─── Fetch Real Database Call History ───────────────────────
  getCallHistory: async () => {
    set({ isLoadingHistory: true });
    try {
      const res = await axiosInstance.get("/calls/history");
      set({ callHistory: res.data });
    } catch (err) {
      console.log("Fetch call history error:", err);
    } finally {
      set({ isLoadingHistory: false });
    }
  }
}));
