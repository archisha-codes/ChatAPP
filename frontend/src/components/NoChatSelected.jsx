import { MessageSquare, Lock } from "lucide-react";

const NoChatSelected = () => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        background: "#222e35",
        color: "#e9edef",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        textAlign: "center",
        padding: "2rem",
        borderBottom: "6px solid #00a884"
      }}
    >
      {/* WhatsApp Web Illustration Icon */}
      <div
        style={{
          width: 100,
          height: 100,
          borderRadius: "50%",
          background: "rgba(0, 168, 132, 0.15)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: "1.5rem"
        }}
      >
        <MessageSquare size={54} style={{ color: "#00a884" }} />
      </div>

      <h2 style={{ fontSize: "2rem", fontWeight: 300, margin: "0 0 0.75rem", color: "#e9edef" }}>
        WhatsApp Web
      </h2>

      <p style={{ color: "#8696a0", fontSize: "0.9rem", maxWidth: 420, lineHeight: 1.6, margin: 0 }}>
        Send and receive messages without keeping your phone online.
        <br />
        Use WhatsApp on up to 4 linked devices and 1 phone simultaneously.
      </p>

      {/* End-to-end encryption notice */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          color: "#8696a0",
          fontSize: "0.8rem",
          marginTop: "4rem"
        }}
      >
        <Lock size={14} /> End-to-end encrypted
      </div>
    </div>
  );
};

export default NoChatSelected;
