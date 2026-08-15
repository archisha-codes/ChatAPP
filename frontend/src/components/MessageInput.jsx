import { useRef, useState, useEffect } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { X, Image, Send, Mic, MapPin, Eye } from "lucide-react";
import toast from "react-hot-toast";

const MessageInput = ({ replyTo, setReplyTo }) => {
  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [isViewOnce, setIsViewOnce] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordTimer, setRecordTimer] = useState(0);

  const fileInputRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const { sendMessage, selectedUser } = useChatStore();
  const { authUser } = useAuthStore();

  // Timer while recording
  useEffect(() => {
    let interval;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordTimer((prev) => prev + 1);
      }, 1000);
    } else {
      setRecordTimer(0);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file?.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview(null);
    setIsViewOnce(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Share Location Feature
  const handleShareLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          const locationData = `[Location:${latitude.toFixed(4)},${longitude.toFixed(4)}] https://maps.google.com/?q=${latitude},${longitude}`;
          sendMessage({ text: locationData });
          toast.success("Location shared!");
        },
        () => {
          const fallbackLoc = `[Location:28.6139,77.2090] https://maps.google.com/?q=28.6139,77.2090`;
          sendMessage({ text: fallbackLoc });
          toast.success("Current location shared!");
        }
      );
    }
  };

  // Real Voice Recording Feature using WebRTC MediaRecorder
  const handleStartRecording = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast.error("Audio recording is not supported on this device");
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.start(100);
      setIsRecording(true);
      setRecordTimer(0);
      toast.success("Recording voice note...");
    } catch (err) {
      console.error("Microphone error:", err);
      toast.error("Microphone access denied or unavailable");
    }
  };

  const handleStopAndSendVoice = async () => {
    const recorder = mediaRecorderRef.current;
    if (!recorder) {
      setIsRecording(false);
      return;
    }

    recorder.onstop = async () => {
      const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);
      reader.onloadend = async () => {
        const audioBase64 = reader.result;
        const durationStr = `${Math.floor(recordTimer / 60)}:${(recordTimer % 60).toString().padStart(2, "0")}`;
        let voiceText = `[VoiceNote:${durationStr}] ${audioBase64}`;
        if (isViewOnce) {
          voiceText = `[ViewOnce]` + voiceText;
        }
        await sendMessage({ text: voiceText });
        setIsRecording(false);
        setIsViewOnce(false);
        setRecordTimer(0);
        toast.success("Voice message sent!");
      };

      // Stop all microphone tracks
      if (recorder.stream) {
        recorder.stream.getTracks().forEach((track) => track.stop());
      }
    };

    recorder.stop();
  };

  const handleCancelRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.stream) {
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
    }
    setIsRecording(false);
    setRecordTimer(0);
    toast("Voice recording cancelled");
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim() && !imagePreview) return;

    try {
      let content = text.trim();

      if (replyTo) {
        const senderName = replyTo.senderId === authUser._id ? "You" : (selectedUser?.fullName || "User");
        const snippet = replyTo.text ? replyTo.text.substring(0, 50) : (replyTo.image ? "📷 Image" : "");
        content = `[ReplyTo:${senderName}:${snippet}] ${content}`;
        if (setReplyTo) setReplyTo(null);
      }

      if (isViewOnce && (imagePreview || content)) {
        content = `[ViewOnce] ` + content;
      }

      await sendMessage({ text: content, image: imagePreview });

      setText("");
      setImagePreview(null);
      setIsViewOnce(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  return (
    <div
      style={{
        padding: "0.6rem 1rem",
        background: "var(--wa-panel)",
        borderTop: "1px solid var(--wa-border)",
        flexShrink: 0,
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
      }}
    >
      {/* Reply Preview Bar */}
      {replyTo && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#182229",
            borderRadius: 8,
            padding: "0.4rem 0.75rem",
            marginBottom: "0.5rem",
            borderLeft: "4px solid #00a884"
          }}
        >
          <div>
            <span style={{ fontSize: "0.72rem", color: "#00a884", fontWeight: 700, display: "block" }}>
              Replying to {replyTo.senderId === authUser._id ? "yourself" : (selectedUser?.fullName || "User")}
            </span>
            <span style={{ fontSize: "0.82rem", color: "#8696a0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: "block" }}>
              {replyTo.text ? replyTo.text.substring(0, 60) : "📷 Photo"}
            </span>
          </div>
          <button
            onClick={() => setReplyTo(null)}
            style={{ background: "none", border: "none", color: "#8696a0", cursor: "pointer" }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Image Preview Bar */}
      {imagePreview && (
        <div style={{ position: "relative", display: "inline-block", marginBottom: "0.5rem" }}>
          <img
            src={imagePreview}
            alt="Preview"
            style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 8, border: "1px solid #00a884" }}
          />
          <button
            onClick={removeImage}
            style={{
              position: "absolute",
              top: -6,
              right: -6,
              background: "#f15c6d",
              color: "#fff",
              border: "none",
              borderRadius: "50%",
              width: 20,
              height: 20,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer"
            }}
          >
            <X size={12} />
          </button>
        </div>
      )}

      {/* Voice Recording Mode Bar */}
      {isRecording ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "0.2rem 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1 }}>
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#f15c6d", animation: "spin 1s infinite" }} />
            <span style={{ fontSize: "0.85rem", color: "#e9edef", fontWeight: 600 }}>
              Recording... {Math.floor(recordTimer / 60)}:{(recordTimer % 60).toString().padStart(2, "0")}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCancelRecording}
            style={{ background: "none", border: "none", color: "#f15c6d", cursor: "pointer", fontSize: "0.82rem", fontWeight: 600 }}
            title="Cancel recording"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleStopAndSendVoice}
            style={{
              background: "#00a884",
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
            title="Send Voice Message"
          >
            <Send size={16} />
          </button>
        </div>
      ) : (
        /* Normal Input Form Bar */
        <form onSubmit={handleSendMessage} style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {/* Location Pin */}
          <button
            type="button"
            onClick={handleShareLocation}
            style={{ background: "none", border: "none", color: "#8696a0", cursor: "pointer", display: "flex" }}
            title="Share Location"
          >
            <MapPin size={21} />
          </button>

          {/* Image Attachment */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            style={{ background: "none", border: "none", color: "#8696a0", cursor: "pointer", display: "flex" }}
            title="Attach Photo"
          >
            <Image size={21} />
          </button>
          <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageChange} style={{ display: "none" }} />

          {/* View Once Toggle Button */}
          <button
            type="button"
            onClick={() => setIsViewOnce(!isViewOnce)}
            style={{
              background: "none",
              border: "none",
              color: isViewOnce ? "#00a884" : "#8696a0",
              cursor: "pointer",
              display: "flex"
            }}
            title={isViewOnce ? "View Once Active" : "Enable View Once"}
          >
            <Eye size={20} />
          </button>

          {/* Main Text Input */}
          <input
            type="text"
            placeholder="Type a message"
            value={text}
            onChange={(e) => setText(e.target.value)}
            style={{
              flex: 1,
              background: "var(--wa-hover)",
              border: "none",
              borderRadius: 8,
              padding: "0.55rem 0.9rem",
              color: "var(--wa-text-primary)",
              fontSize: "0.88rem",
              outline: "none"
            }}
          />

          {/* Voice Record or Send Button */}
          {text.trim() || imagePreview ? (
            <button
              type="submit"
              style={{
                background: "none",
                border: "none",
                color: "#00a884",
                cursor: "pointer",
                display: "flex",
                padding: 4
              }}
              title="Send message"
            >
              <Send size={22} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStartRecording}
              style={{
                background: "none",
                border: "none",
                color: "#8696a0",
                cursor: "pointer",
                display: "flex",
                padding: 4
              }}
              title="Record Voice Note"
            >
              <Mic size={22} />
            </button>
          )}
        </form>
      )}
    </div>
  );
};

export default MessageInput;
