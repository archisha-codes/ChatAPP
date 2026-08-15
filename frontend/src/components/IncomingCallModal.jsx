import { useCallStore } from "../store/useCallStore";
import { useChatStore } from "../store/useChatStore";
import { Phone, PhoneOff, Video } from "lucide-react";

const IncomingCallModal = () => {
  const { callState, activeCall, acceptCall, rejectCall } = useCallStore();
  const { getDisplayName } = useChatStore();

  if (callState !== "RINGING" || !activeCall || activeCall.isCaller) {
    return null;
  }

  const { caller, type } = activeCall;
  const displayName = getDisplayName(caller);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        background: "rgba(11, 20, 26, 0.95)",
        backdropFilter: "blur(16px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "3.5rem 1.5rem",
        color: "#e9edef",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
      }}
    >
      {/* Top Header Label */}
      <div style={{ textAlign: "center", zIndex: 10 }}>
        <p style={{ fontSize: "0.88rem", color: "#00a884", textTransform: "uppercase", letterSpacing: "1.5px", marginBottom: "0.5rem", fontWeight: 700 }}>
          Incoming {type === "video" ? "Video Call" : "Voice Call"}
        </p>
        <h2 style={{ fontSize: "1.85rem", fontWeight: 700, margin: 0, color: "#e9edef" }}>
          {displayName}
        </h2>
        <p style={{ fontSize: "0.85rem", color: "#8696a0", marginTop: "0.4rem" }}>
          WhatsApp Audio / Video Call
        </p>
      </div>

      {/* Center Caller Avatar with Pulsing Ring */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "relative" }}>
        <div
          style={{
            width: 140,
            height: 140,
            borderRadius: "50%",
            padding: 5,
            background: "linear-gradient(135deg, #00a884, #005c4b)",
            boxShadow: "0 0 40px rgba(0, 168, 132, 0.6)",
            animation: "pulse 1.5s infinite"
          }}
        >
          <img
            src={caller?.profilePic || "/avatar.png"}
            alt={displayName}
            style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }}
          />
        </div>
        <span style={{ fontSize: "0.82rem", color: "#8696a0", marginTop: "1.25rem" }}>
          🔒 End-to-end encrypted call
        </span>
      </div>

      {/* Bottom Accept & Reject Action Buttons */}
      <div style={{ display: "flex", alignItems: "center", gap: "3rem", zIndex: 10 }}>
        {/* Decline / Reject Button */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <button
            onClick={rejectCall}
            style={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              background: "#f15c6d",
              border: "none",
              color: "#fff",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 6px 20px rgba(241, 92, 109, 0.5)",
              transition: "transform 0.15s"
            }}
            title="Decline Call"
          >
            <PhoneOff size={28} />
          </button>
          <span style={{ fontSize: "0.8rem", color: "#8696a0", fontWeight: 600 }}>Decline</span>
        </div>

        {/* Accept Button */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <button
            onClick={acceptCall}
            style={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              background: "#00a884",
              border: "none",
              color: "#fff",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 6px 20px rgba(0, 168, 132, 0.5)",
              transition: "transform 0.15s"
            }}
            title="Accept Call"
          >
            {type === "video" ? <Video size={28} /> : <Phone size={28} />}
          </button>
          <span style={{ fontSize: "0.8rem", color: "#00a884", fontWeight: 700 }}>Accept</span>
        </div>
      </div>

      <style>{"@keyframes pulse{0%{transform:scale(1)}50%{transform:scale(1.05)}100%{transform:scale(1)}}"}</style>
    </div>
  );
};

export default IncomingCallModal;
