import { useState, useEffect } from "react";
import { X, ChevronLeft, ChevronRight, Send } from "lucide-react";

const StatusViewer = ({ status, onClose, onNext, onPrev }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!status) return;

    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          if (onNext) onNext();
          return 100;
        }
        return prev + 2;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [status, onNext]);

  if (!status) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "#0b141a",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "1.5rem 1rem",
        color: "#e9edef",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
      }}
    >
      {/* Top Progress Bar */}
      <div style={{ width: "100%", maxWidth: 420, zIndex: 10 }}>
        <div
          style={{
            height: 3,
            background: "rgba(255, 255, 255, 0.2)",
            borderRadius: 2,
            overflow: "hidden",
            marginBottom: "0.75rem"
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${progress}%`,
              background: "#00a884",
              transition: "width 0.1s linear"
            }}
          />
        </div>

        {/* User Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <img
              src={status.userPic || "/avatar.png"}
              alt={status.userName}
              style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover", border: "2px solid #00a884" }}
            />
            <div>
              <p style={{ fontWeight: 600, fontSize: "0.95rem", margin: 0 }}>{status.userName}</p>
              <p style={{ fontSize: "0.75rem", color: "#8696a0", margin: "2px 0 0" }}>{status.timestamp}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", color: "#8696a0", cursor: "pointer", padding: 4 }}
          >
            <X size={24} />
          </button>
        </div>
      </div>

      {/* Main Status Display Area */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 420,
          flex: 1,
          margin: "1rem 0",
          borderRadius: 20,
          overflow: "hidden",
          background: status.color || "linear-gradient(135deg, #005c4b, #111b21)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem",
          textAlign: "center",
          boxShadow: "0 12px 40px rgba(0,0,0,0.5)"
        }}
      >
        {status.mediaUrl ? (
          <img
            src={status.mediaUrl}
            alt="Status Media"
            style={{ maxWidth: "100%", maxHeight: "70%", objectFit: "contain", borderRadius: 12, marginBottom: "1rem" }}
          />
        ) : null}

        {status.caption && (
          <p style={{ fontSize: "1.25rem", fontWeight: 600, lineHeight: 1.5, textShadow: "0 2px 4px rgba(0,0,0,0.4)" }}>
            {status.caption}
          </p>
        )}

        {/* Prev / Next Nav Overlay Buttons */}
        <button
          onClick={onPrev}
          style={{
            position: "absolute",
            left: 10,
            top: "50%",
            transform: "translateY(-50%)",
            background: "rgba(0,0,0,0.3)",
            border: "none",
            color: "#fff",
            borderRadius: "50%",
            width: 36,
            height: 36,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <ChevronLeft size={22} />
        </button>

        <button
          onClick={onNext}
          style={{
            position: "absolute",
            right: 10,
            top: "50%",
            transform: "translateY(-50%)",
            background: "rgba(0,0,0,0.3)",
            border: "none",
            color: "#fff",
            borderRadius: "50%",
            width: 36,
            height: 36,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <ChevronRight size={22} />
        </button>
      </div>

      {/* Reply to Status Input */}
      <div style={{ width: "100%", maxWidth: 420, display: "flex", gap: 10 }}>
        <input
          type="text"
          placeholder="Reply to status..."
          style={{
            flex: 1,
            background: "#202c33",
            border: "1px solid #222d34",
            borderRadius: 24,
            padding: "0.75rem 1.25rem",
            color: "#e9edef",
            fontSize: "0.9rem",
            outline: "none"
          }}
        />
        <button
          style={{
            width: 44,
            height: 44,
            borderRadius: "50%",
            background: "#00a884",
            border: "none",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer"
          }}
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};

export default StatusViewer;
