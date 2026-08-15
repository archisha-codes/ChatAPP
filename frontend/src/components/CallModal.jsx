import { useEffect, useRef } from "react";
import { useCallStore } from "../store/useCallStore";
import { useChatStore } from "../store/useChatStore";
import { Mic, MicOff, Video, VideoOff, PhoneOff, Volume2, VolumeX } from "lucide-react";

const CallModal = () => {
  const {
    callState,
    activeCall,
    localStream,
    remoteStream,
    callDuration,
    isMuted,
    isVideoOn,
    toggleMute,
    toggleCamera,
    endCall
  } = useCallStore();

  const { getDisplayName } = useChatStore();

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const remoteAudioRef = useRef(null);

  // Attach local stream to PIP video
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream, callState]);

  // Attach remote stream to main video/audio
  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
    if (remoteAudioRef.current && remoteStream) {
      remoteAudioRef.current.srcObject = remoteStream;
    }
  }, [remoteStream, callState]);

  // Render modal only for active caller states or connected receiver states
  if (
    callState === "IDLE" ||
    !activeCall ||
    (callState === "RINGING" && !activeCall.isCaller)
  ) {
    return null;
  }

  const otherUser = activeCall.isCaller ? activeCall.receiver : activeCall.caller;
  const displayName = getDisplayName(otherUser);
  const isVideo = activeCall.type === "video";

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const getStatusSubtext = () => {
    switch (callState) {
      case "CALLING":
        return "Calling...";
      case "RINGING":
        return "Ringing...";
      case "CONNECTING":
        return "Connecting call...";
      case "CONNECTED":
        return formatDuration(callDuration);
      case "REJECTED":
        return "Call declined";
      case "ENDED":
        return "Call ended";
      default:
        return "Calling...";
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(11, 20, 26, 0.95)",
        backdropFilter: "blur(16px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "3rem 1.5rem",
        color: "#e9edef",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
      }}
    >
      {/* Hidden audio tag to play remote audio stream */}
      <audio ref={remoteAudioRef} autoPlay playsInline style={{ display: "none" }} />

      {/* Header Info */}
      <div style={{ textAlign: "center", zIndex: 10 }}>
        <p style={{ fontSize: "0.85rem", color: "#8696a0", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "0.5rem" }}>
          WhatsApp {isVideo ? "Video Call" : "Voice Call"}
        </p>
        <h2 style={{ fontSize: "1.75rem", fontWeight: 700, margin: 0 }}>{displayName}</h2>
        <p style={{ fontSize: "0.9rem", color: callState === "CONNECTED" ? "#00a884" : "#8696a0", marginTop: "0.4rem", fontWeight: 600 }}>
          {getStatusSubtext()}
        </p>
      </div>

      {/* Main Center Display (Remote Video/Audio Feed or Avatar) */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 520,
          height: 340,
          borderRadius: 24,
          overflow: "hidden",
          background: "#202c33",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 12px 40px rgba(0,0,0,0.6)",
          border: "1px solid rgba(134, 150, 160, 0.2)"
        }}
      >
        {isVideo ? (
          <div style={{ width: "100%", height: "100%", position: "relative", background: "#111b21" }}>
            {/* Remote Video Stream Feed */}
            {remoteStream ? (
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <img
                  src={otherUser?.profilePic || "/avatar.png"}
                  alt={displayName}
                  style={{ width: 100, height: 100, borderRadius: "50%", objectFit: "cover", marginBottom: "0.75rem" }}
                />
                <span style={{ fontSize: "0.85rem", color: "#8696a0" }}>{getStatusSubtext()}</span>
              </div>
            )}

            {/* Self PIP Video Feed */}
            {localStream && (
              <div
                style={{
                  position: "absolute",
                  bottom: 16,
                  right: 16,
                  width: 100,
                  height: 140,
                  borderRadius: 12,
                  overflow: "hidden",
                  border: "2px solid #00a884",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
                  background: "#111b21"
                }}
              >
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    transform: "scaleX(-1)",
                    display: isVideoOn ? "block" : "none"
                  }}
                />
                {!isVideoOn && (
                  <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#8696a0", fontSize: "0.7rem" }}>
                    Off
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* Voice Call Display Avatar */
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div
              style={{
                width: 120,
                height: 120,
                borderRadius: "50%",
                padding: 4,
                background: "linear-gradient(135deg, #00a884, #005c4b)",
                marginBottom: "1rem",
                boxShadow: callState === "CONNECTED" ? "0 0 30px rgba(0, 168, 132, 0.5)" : "none"
              }}
            >
              <img
                src={otherUser?.profilePic || "/avatar.png"}
                alt={displayName}
                style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }}
              />
            </div>
            <p style={{ fontSize: "0.85rem", color: "#8696a0", margin: 0 }}>
              {isMuted ? "Your mic is muted" : "End-to-end encrypted voice call"}
            </p>
          </div>
        )}
      </div>

      {/* Control Buttons */}
      <div style={{ display: "flex", alignItems: "center", gap: "1.25rem", zIndex: 10 }}>
        {/* Mute Mic Button */}
        <button
          onClick={toggleMute}
          style={{
            width: 52,
            height: 52,
            borderRadius: "50%",
            background: isMuted ? "#f15c6d" : "rgba(255,255,255,0.15)",
            border: "none",
            color: "#fff",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "transform 0.15s, background 0.2s"
          }}
          title={isMuted ? "Unmute Mic" : "Mute Mic"}
        >
          {isMuted ? <MicOff size={22} /> : <Mic size={22} />}
        </button>

        {/* Video Toggle Button (for video calls) */}
        {isVideo && (
          <button
            onClick={toggleCamera}
            style={{
              width: 52,
              height: 52,
              borderRadius: "50%",
              background: !isVideoOn ? "#f15c6d" : "rgba(255,255,255,0.15)",
              border: "none",
              color: "#fff",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "transform 0.15s, background 0.2s"
            }}
            title={isVideoOn ? "Turn Camera Off" : "Turn Camera On"}
          >
            {!isVideoOn ? <VideoOff size={22} /> : <Video size={22} />}
          </button>
        )}

        {/* End Call Button */}
        <button
          onClick={() => endCall("cancelled")}
          style={{
            width: 60,
            height: 60,
            borderRadius: "50%",
            background: "#f15c6d",
            border: "none",
            color: "#fff",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 6px 20px rgba(241, 92, 109, 0.4)",
            transition: "transform 0.15s"
          }}
          title="End Call"
        >
          <PhoneOff size={26} />
        </button>
      </div>
    </div>
  );
};

export default CallModal;
