import { useChatStore } from "../store/useChatStore";
import { useEffect, useRef, useState } from "react";
import ChatHeader from "../components/ChatHeader.jsx";
import MessageInput from "../components/MessageInput.jsx";
import MessageSkeleton from "./skeletons/MessageSkeleton.jsx";
import { useAuthStore } from "../store/useAuthStore.js";
import { formatMessageTime } from "../lib/utils.js";
import toast from "react-hot-toast";
import {
  Reply,
  Copy,
  Forward,
  Pin,
  Star,
  Trash,
  CheckCheck,
  X,
  ChevronDown,
  Pause,
  Play,
  Eye,
  MapPin,
  ExternalLink,
  Ban,
  Download,
  RefreshCw
} from "lucide-react";
import { useThemeStore, WALLPAPERS } from "../store/useThemeStore.js";

// Safe JSON parser helpers for localStorage
function safeParseArray(key) {
  try {
    const item = localStorage.getItem(key);
    if (!item) return [];
    const parsed = JSON.parse(item);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function safeParseSet(key) {
  return new Set(safeParseArray(key));
}

const ChatContainer = () => {
  // 1. REFS
  const messagesContainerRef = useRef(null);
  const currentAudioRef = useRef(null);
  const isNearBottomRef = useRef(true);

  // 2. STORE HOOKS (UNCONDITIONALLY AT TOP)
  const {
    messages = [],
    getMessages,
    isMessagesLoading,
    isMessagesError,
    selectedUser,
    subscribeToMessages,
    unsubscribeFromMessages,
  } = useChatStore();
  const { authUser, onlineUsers = [] } = useAuthStore();
  const { wallpaper = "doodle", customWallpaperUrl } = useThemeStore();

  // 3. STATE HOOKS
  const [replyTo, setReplyTo] = useState(null);
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [playingVoiceId, setPlayingVoiceId] = useState(null);
  const [showScrollBottomBtn, setShowScrollBottomBtn] = useState(false);
  const [viewOnceOpened, setViewOnceOpened] = useState(() => safeParseSet("wa_viewonce_opened"));
  const [activeViewOnceModal, setActiveViewOnceModal] = useState(null);
  const [starredIds, setStarredIds] = useState(() => safeParseSet("wa_starred"));
  const [pinnedIds, setPinnedIds] = useState(() => safeParseArray("wa_pinned"));
  const [deletedForMeIds, setDeletedForMeIds] = useState(() => safeParseSet("wa_deleted_for_me"));
  const [deletedForEveryoneIds, setDeletedForEveryoneIds] = useState(() => safeParseSet("wa_deleted_everyone"));

  const isOnline = selectedUser?._id ? (onlineUsers || []).includes(selectedUser._id) : false;

  // 4. EFFECT HOOKS
  useEffect(() => {
    if (selectedUser?._id) {
      getMessages(selectedUser._id);
      subscribeToMessages();
      return () => unsubscribeFromMessages();
    }
  }, [selectedUser?._id, getMessages, subscribeToMessages, unsubscribeFromMessages]);

  useEffect(() => {
    const handleOutsideClick = () => setActiveMenuId(null);
    window.addEventListener("click", handleOutsideClick);
    return () => window.removeEventListener("click", handleOutsideClick);
  }, []);

  // Helper: Scroll to bottom
  const scrollToBottom = (smooth = true) => {
    const el = messagesContainerRef.current;
    if (el) {
      el.scrollTo({
        top: el.scrollHeight,
        behavior: smooth ? "smooth" : "auto"
      });
      isNearBottomRef.current = true;
      setShowScrollBottomBtn(false);
    }
  };

  // Scroll listener for container
  const handleScroll = () => {
    const el = messagesContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom < 120;
    isNearBottomRef.current = nearBottom;
    setShowScrollBottomBtn(distanceFromBottom > 160);
  };

  // Auto-scroll when active conversation opens
  useEffect(() => {
    if (selectedUser?._id) {
      isNearBottomRef.current = true;
      setShowScrollBottomBtn(false);
      const timer = setTimeout(() => scrollToBottom(false), 60);
      return () => clearTimeout(timer);
    }
  }, [selectedUser?._id]);

  // Auto-scroll when messages update
  useEffect(() => {
    if (!messages || messages.length === 0) return;
    const lastMsg = messages[messages.length - 1];
    const authIdVal = typeof authUser === "object" ? authUser?._id : authUser;
    const senderIdVal = typeof lastMsg?.senderId === "object" ? lastMsg.senderId?._id : lastMsg?.senderId;
    const isMyMsg = Boolean(senderIdVal && authIdVal && String(senderIdVal) === String(authIdVal));

    if (isNearBottomRef.current || isMyMsg) {
      const timer = setTimeout(() => scrollToBottom(true), 40);
      return () => clearTimeout(timer);
    } else {
      setShowScrollBottomBtn(true);
    }
  }, [messages, authUser]);

  // ─── CONDITIONAL EARLY RETURNS ───────────────────────────────────

  // 1. STATE: LOADING MESSAGES
  if (isMessagesLoading) {
    return (
      <div style={{ height: "100%", width: "100%", display: "flex", flexDirection: "column", background: "var(--wa-bg)" }}>
        <ChatHeader />
        <MessageSkeleton />
        <MessageInput replyTo={replyTo} setReplyTo={setReplyTo} />
      </div>
    );
  }

  // 2. STATE: API REQUEST FAILURE
  if (isMessagesError) {
    return (
      <div style={{ height: "100%", width: "100%", display: "flex", flexDirection: "column", background: "var(--wa-bg)" }}>
        <ChatHeader />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem", textAlign: "center" }}>
          <div style={{ width: 64, height: 64, borderRadius: "50%", background: "var(--wa-panel)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1rem" }}>
            <span style={{ fontSize: "1.8rem" }}>💬</span>
          </div>

          <h3 style={{ fontSize: "1.2rem", fontWeight: 700, margin: "0 0 0.5rem", color: "var(--wa-accent)" }}>
            Unable to load messages
          </h3>
          <p style={{ fontSize: "0.85rem", color: "var(--wa-text-secondary)", maxWidth: 360, margin: "0 0 1.5rem" }}>
            An issue occurred while loading this conversation. Please try reloading.
          </p>

          <button
            onClick={() => selectedUser?._id && getMessages(selectedUser._id)}
            style={{
              padding: "0.6rem 1.35rem",
              background: "var(--wa-accent)",
              color: "var(--wa-bg)",
              border: "none",
              borderRadius: 8,
              fontWeight: 700,
              cursor: "pointer",
              fontSize: "0.85rem",
              display: "flex",
              alignItems: "center",
              gap: 8
            }}
          >
            <RefreshCw size={16} /> Retry Loading Chat
          </button>
        </div>
        <MessageInput replyTo={replyTo} setReplyTo={setReplyTo} />
      </div>
    );
  }

  // Voice note handler
  const handleTogglePlayVoice = (messageId, audioUrl) => {
    if (playingVoiceId === messageId) {
      if (currentAudioRef.current) currentAudioRef.current.pause();
      setPlayingVoiceId(null);
    } else {
      if (currentAudioRef.current) currentAudioRef.current.pause();
      if (audioUrl) {
        const audio = new Audio(audioUrl);
        currentAudioRef.current = audio;
        audio.play().catch((err) => console.log("Audio play error:", err));
        setPlayingVoiceId(messageId);
        audio.onended = () => setPlayingVoiceId(null);
      } else {
        setPlayingVoiceId(messageId);
        setTimeout(() => setPlayingVoiceId(null), 3000);
      }
    }
  };

  // Message text parser
  const parseMessageText = (text) => {
    if (!text || typeof text !== "string") {
      return { reply: null, isVoice: false, isLocation: false, isViewOnce: false, isDoc: false, isForwarded: false, cleanText: text ? String(text) : "" };
    }

    try {
      let isForwarded = false;
      let raw = text;
      if (raw.startsWith("[Forwarded]")) {
        isForwarded = true;
        raw = raw.replace("[Forwarded]", "").trim();
      }

      let isViewOnce = false;
      if (raw.startsWith("[ViewOnce]")) {
        isViewOnce = true;
        raw = raw.replace("[ViewOnce]", "").trim();
      }

      let isDoc = false;
      let docTitle = "";
      let docName = "";
      let docInfo = "";
      const docMatch = raw.match(/^\[Doc:(.*?):(.*?):(.*?)]$/);
      if (docMatch) {
        isDoc = true;
        docName = docMatch[1];
        docInfo = docMatch[2];
        docTitle = docMatch[3];
      } else if (!raw.startsWith("[VoiceNote") && !raw.includes("data:audio/") && (raw.endsWith(".pdf") || raw.endsWith(".doc") || raw.endsWith(".docx"))) {
        isDoc = true;
        docName = raw;
        docInfo = "PDF Document";
        docTitle = raw.replace(/\.(pdf|doc|docx)$/i, "");
      }

      let isVoice = false;
      let voiceDuration = "0:05";
      let voiceAudioUrl = null;
      const voiceMatch = raw.match(/^\[VoiceNote:(.*?)\](?:\s*(data:audio\/[^;]+;base64,.*))?$/);
      if (voiceMatch) {
        isVoice = true;
        voiceDuration = voiceMatch[1] || "0:05";
        voiceAudioUrl = voiceMatch[2] || null;
      }

      let isLocation = false;
      let locationCoords = null;
      let locationUrl = null;
      const locMatch = raw.match(/^\[Location:(.*?)\]\s*(https:\/\/.*)?$/);
      if (locMatch) {
        isLocation = true;
        locationCoords = locMatch[1];
        locationUrl = locMatch[2] || `https://maps.google.com/?q=${locationCoords}`;
      }

      let reply = null;
      let cleanText = raw;
      const replyMatch = raw.match(/^\[ReplyTo:([^:]+):([^\]]*)\]\s*(.*)$/);
      if (replyMatch) {
        reply = { senderName: replyMatch[1], text: replyMatch[2] };
        cleanText = replyMatch[3];
      }

      return { reply, isVoice, voiceDuration, voiceAudioUrl, isLocation, locationCoords, locationUrl, isViewOnce, isDoc, docTitle, docName, docInfo, isForwarded, cleanText };
    } catch (e) {
      return { reply: null, isVoice: false, isLocation: false, isViewOnce: false, isDoc: false, isForwarded: false, cleanText: String(text) };
    }
  };

  const handleCopyMessage = (text) => {
    const parsed = parseMessageText(text);
    if (parsed.cleanText) navigator.clipboard.writeText(parsed.cleanText);
    toast.success("Copied to clipboard!");
    setActiveMenuId(null);
  };

  const handleTogglePin = (msgId) => {
    const safePinned = Array.isArray(pinnedIds) ? pinnedIds : [];
    const updated = safePinned.includes(msgId)
      ? safePinned.filter(id => id !== msgId)
      : [...safePinned, msgId];
    setPinnedIds(updated);
    try { localStorage.setItem("wa_pinned", JSON.stringify(updated)); } catch (e) {}
    toast.success(safePinned.includes(msgId) ? "Message unpinned" : "Message pinned");
    setActiveMenuId(null);
  };

  const handleToggleStar = (msgId) => {
    const updated = new Set(starredIds);
    if (updated.has(msgId)) updated.delete(msgId);
    else updated.add(msgId);
    setStarredIds(updated);
    try { localStorage.setItem("wa_starred", JSON.stringify(Array.from(updated))); } catch (e) {}
    toast.success(updated.has(msgId) ? "Message unstarred" : "Message starred");
    setActiveMenuId(null);
  };

  const handleDeleteForMe = (msgId) => {
    const updated = new Set(deletedForMeIds);
    updated.add(msgId);
    setDeletedForMeIds(updated);
    try { localStorage.setItem("wa_deleted_for_me", JSON.stringify(Array.from(updated))); } catch (e) {}
    setActiveMenuId(null);
    toast.success("Deleted for me");
  };

  const handleDeleteForEveryone = (msgId) => {
    const updated = new Set(deletedForEveryoneIds);
    updated.add(msgId);
    setDeletedForEveryoneIds(updated);
    try { localStorage.setItem("wa_deleted_everyone", JSON.stringify(Array.from(updated))); } catch (e) {}
    setActiveMenuId(null);
    toast.success("Deleted for everyone");
  };

  const handleOpenViewOnce = (message) => {
    const updated = new Set(viewOnceOpened);
    updated.add(message._id);
    setViewOnceOpened(updated);
    try { localStorage.setItem("wa_viewonce_opened", JSON.stringify(Array.from(updated))); } catch (e) {}
    setActiveViewOnceModal(message);
  };

  const safeMessagesList = Array.isArray(messages) ? messages : [];
  const safeDeletedForMe = deletedForMeIds instanceof Set ? deletedForMeIds : new Set();
  const safePinnedIds = Array.isArray(pinnedIds) ? pinnedIds : [];

  const visibleMessages = safeMessagesList
    .filter(msg => msg && msg._id && !safeDeletedForMe.has(msg._id))
    .sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));

  const currentChatPinned = visibleMessages.filter(msg => safePinnedIds.includes(msg._id));

  // Resolve Wallpaper styling
  let wallpaperBg = "var(--wa-bg)";
  let wallpaperBgImage = "none";
  let wallpaperBgSize = "auto";

  if (wallpaper === "custom" && customWallpaperUrl) {
    wallpaperBgImage = `url("${customWallpaperUrl}")`;
    wallpaperBgSize = "cover";
  } else {
    const wallpaperObj = (Array.isArray(WALLPAPERS) ? WALLPAPERS : []).find(w => w && w.id === wallpaper) || (WALLPAPERS && WALLPAPERS[0]) || {};
    const wpStyle = wallpaperObj?.style || {};
    wallpaperBg = wpStyle.background || "var(--wa-bg)";
    wallpaperBgImage = wpStyle.backgroundImage || "none";
    wallpaperBgSize = wpStyle.backgroundSize || "auto";
  }

  return (
    <div style={{ height: "100%", width: "100%", display: "flex", flexDirection: "column", overflow: "hidden", background: "var(--wa-bg)", color: "var(--wa-text-primary)", position: "relative" }}>

      {/* 1. Chat Header */}
      <ChatHeader />

      {/* 2. Pinned Message Bar */}
      {currentChatPinned.length > 0 && currentChatPinned[currentChatPinned.length - 1] && (
        <div style={{ background: "var(--wa-panel)", borderBottom: "1px solid var(--wa-border)", padding: "0.4rem 1rem", display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.78rem", zIndex: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, overflow: "hidden", flex: 1 }}>
            <Pin size={13} style={{ transform: "rotate(45deg)", color: "var(--wa-accent)" }} />
            <span style={{ fontWeight: 600, color: "var(--wa-accent)" }}>Pinned:</span>
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "var(--wa-text-secondary)" }}>
              {parseMessageText(currentChatPinned[currentChatPinned.length - 1]?.text || "").cleanText || "Attachment"}
            </span>
          </div>
          <button onClick={() => handleTogglePin(currentChatPinned[currentChatPinned.length - 1]._id)} style={{ background: "none", border: "none", color: "var(--wa-text-secondary)", cursor: "pointer" }}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* 3. Scrollable Messages Container with Wallpaper Background */}
      <div
        ref={messagesContainerRef}
        onScroll={handleScroll}
        style={{
          flex: 1,
          overflowY: "auto",
          minHeight: 0,
          padding: "1rem 1rem 0.5rem",
          background: wallpaperBg,
          backgroundImage: wallpaperBgImage,
          backgroundSize: wallpaperBgSize,
          backgroundRepeat: "repeat",
          backgroundPosition: "center"
        }}
      >
        {/* ZERO MESSAGES STATE */}
        {visibleMessages.length === 0 ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", padding: "2rem", color: "var(--wa-text-secondary)", textAlign: "center" }}>
            <span style={{ fontSize: "2.8rem", marginBottom: "0.5rem" }}>👋</span>
            <p style={{ margin: 0, fontWeight: 700, color: "var(--wa-text-primary)", fontSize: "1.1rem" }}>No messages yet</p>
            <p style={{ margin: "6px 0 0", fontSize: "0.85rem" }}>Start the conversation 👋</p>
          </div>
        ) : (
          /* CHRONOLOGICAL MESSAGES LIST (OLDEST -> NEWEST AT BOTTOM) */
          visibleMessages.map((message) => {
            if (!message || !message._id) return null;

            const senderIdVal = typeof message.senderId === "object" ? message.senderId?._id : message.senderId;
            const authIdVal = typeof authUser === "object" ? authUser?._id : authUser;
            const isSender = Boolean(senderIdVal && authIdVal && String(senderIdVal) === String(authIdVal));

            const parsed = parseMessageText(message.text || "");
            const isStarred = (starredIds instanceof Set) && starredIds.has(message._id);
            const isPinned = safePinnedIds.includes(message._id);
            const isDeletedEveryone = (deletedForEveryoneIds instanceof Set) && deletedForEveryoneIds.has(message._id);
            const isViewOnceOpened = (viewOnceOpened instanceof Set) && viewOnceOpened.has(message._id);

            return (
              <div
                key={message._id}
                id={`msg-${message._id}`}
                style={{
                  display: "flex",
                  alignItems: "flex-end",
                  gap: 8,
                  justifyContent: isSender ? "flex-end" : "flex-start",
                  marginBottom: 12
                }}
              >
                {/* Receiver Avatar */}
                {!isSender && (
                  <img
                    src={selectedUser?.profilePic || "/avatar.png"}
                    alt="Sender Profile"
                    style={{ width: 28, height: 28, borderRadius: "50%", objectFit: "cover", marginBottom: 4 }}
                  />
                )}

                {/* Message Bubble Wrapper */}
                <div style={{ position: "relative", maxWidth: "70%" }}>

                  {/* Dropdown Options Trigger */}
                  {!isDeletedEveryone && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenuId(activeMenuId === message._id ? null : message._id);
                      }}
                      style={{ position: "absolute", top: 4, right: 4, background: "transparent", border: "none", color: "var(--wa-text-secondary)", cursor: "pointer", opacity: 0.7, zIndex: 10 }}
                    >
                      <ChevronDown size={14} />
                    </button>
                  )}

                  {/* Forwarded Header */}
                  {parsed.isForwarded && (
                    <span style={{ fontSize: "0.72rem", fontStyle: "italic", color: "var(--wa-text-secondary)", display: "flex", alignItems: "center", gap: 4, marginBottom: 3 }}>
                      <Forward size={12} /> Forwarded
                    </span>
                  )}

                  {/* Message Bubble Box */}
                  <div
                    style={{
                      padding: parsed.isDoc ? "0" : "0.55rem 0.75rem",
                      borderRadius: isSender ? "8px 0px 8px 8px" : "0px 8px 8px 8px",
                      background: isSender ? "var(--wa-sent)" : "var(--wa-recv)",
                      color: "var(--wa-text-primary)",
                      fontSize: "0.88rem",
                      boxShadow: "0 1px 2px rgba(0,0,0,0.3)",
                      border: "1px solid rgba(255,255,255,0.04)",
                      overflow: "hidden"
                    }}
                  >
                    {/* Deleted Message Notice */}
                    {isDeletedEveryone ? (
                      <p style={{ fontStyle: "italic", color: "var(--wa-text-secondary)", display: "flex", alignItems: "center", gap: 6, margin: "0.5rem" }}>
                        <Ban size={14} /> This message was deleted
                      </p>
                    ) : (
                      <>
                        {/* PDF / Document Card */}
                        {parsed.isDoc ? (
                          <div className="wa-doc-card">
                            <div className="wa-doc-banner">
                              {parsed.docTitle || "Document"}
                            </div>
                            <div className="wa-doc-body">
                              <div className="wa-pdf-icon">
                                PDF
                              </div>
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <p style={{ fontWeight: 600, fontSize: "0.88rem", color: "var(--wa-text-primary)", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                  {parsed.docName || "file.pdf"}
                                </p>
                                <span style={{ fontSize: "0.72rem", color: "var(--wa-text-secondary)" }}>
                                  {parsed.docInfo || "PDF Document"}
                                </span>
                              </div>
                              <Download size={18} style={{ color: "var(--wa-accent)", flexShrink: 0, cursor: "pointer" }} />
                            </div>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 4, padding: "0.3rem 0.6rem", background: "var(--wa-panel)", fontSize: "0.68rem", color: "var(--wa-text-secondary)" }}>
                              <span>{formatMessageTime(message.createdAt)}</span>
                              {isSender && <CheckCheck size={14} style={{ color: isOnline ? "var(--wa-accent-light)" : "var(--wa-text-secondary)" }} />}
                            </div>
                          </div>
                        ) : (
                          <>
                            {/* Replied Message Preview */}
                            {parsed.reply && (
                              <div style={{ padding: "0.35rem 0.5rem", background: "rgba(0,0,0,0.2)", borderLeft: "3px solid var(--wa-accent)", borderRadius: 4, marginBottom: 6, fontSize: "0.78rem" }}>
                                <span style={{ fontWeight: 600, color: "var(--wa-accent)", display: "block" }}>{parsed.reply.senderName}</span>
                                <span style={{ color: "var(--wa-text-secondary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: "block" }}>{parsed.reply.text}</span>
                              </div>
                            )}

                            {/* View Once Card */}
                            {parsed.isViewOnce ? (
                              <div
                                onClick={() => !isViewOnceOpened && handleOpenViewOnce(message)}
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 8,
                                  padding: "0.5rem 0.75rem",
                                  borderRadius: 20,
                                  background: isViewOnceOpened ? "rgba(255,255,255,0.05)" : "rgba(0,168,132,0.2)",
                                  border: "1px solid var(--wa-accent)",
                                  cursor: isViewOnceOpened ? "default" : "pointer",
                                  marginBottom: 4
                                }}
                              >
                                <Eye size={18} style={{ color: isViewOnceOpened ? "var(--wa-text-secondary)" : "var(--wa-accent)" }} />
                                <span style={{ fontWeight: 600, fontSize: "0.85rem", color: isViewOnceOpened ? "var(--wa-text-secondary)" : "var(--wa-text-primary)" }}>
                                  {isViewOnceOpened ? "Opened" : "Photo (View Once)"}
                                </span>
                              </div>
                            ) : (
                              <>
                                {/* Image Attachment */}
                                {message.image && (
                                  <img src={message.image} alt="Media" style={{ maxWidth: "100%", maxHeight: 260, borderRadius: 8, marginBottom: 6, objectFit: "cover" }} />
                                )}

                                {/* Voice Message Player */}
                                {parsed.isVoice ? (
                                  <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0.3rem 0" }}>
                                    <button
                                      onClick={() => handleTogglePlayVoice(message._id, parsed.voiceAudioUrl)}
                                      style={{ width: 36, height: 36, borderRadius: "50%", background: "var(--wa-accent)", border: "none", color: "var(--wa-bg)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                                    >
                                      {playingVoiceId === message._id ? <Pause size={18} /> : <Play size={18} style={{ marginLeft: 2 }} />}
                                    </button>
                                    <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 3, height: 20 }}>
                                      {[12, 20, 8, 16, 24, 14, 18, 10, 22, 14, 8, 18].map((h, i) => (
                                        <span key={i} style={{ width: 3, height: `${h}px`, background: playingVoiceId === message._id ? "var(--wa-accent-light)" : "var(--wa-text-secondary)", borderRadius: 2 }} />
                                      ))}
                                    </div>
                                    <span style={{ fontSize: "0.75rem", color: "var(--wa-text-secondary)" }}>{parsed.voiceDuration}</span>
                                  </div>
                                ) : null}

                                {/* Location Pin */}
                                {parsed.isLocation ? (
                                  <div style={{ padding: "0.4rem 0" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--wa-accent)", fontWeight: 600, fontSize: "0.85rem", marginBottom: 4 }}>
                                      <MapPin size={16} /> Shared Location ({parsed.locationCoords})
                                    </div>
                                    <a href={parsed.locationUrl} target="_blank" rel="noreferrer" style={{ fontSize: "0.78rem", color: "var(--wa-accent)", textDecoration: "underline", display: "inline-flex", alignItems: "center", gap: 4 }}>
                                      Open in Google Maps <ExternalLink size={12} />
                                    </a>
                                  </div>
                                ) : null}

                                {/* Message Text */}
                                {!parsed.isVoice && !parsed.isLocation && !parsed.isDoc && parsed.cleanText ? (
                                  <p style={{ margin: 0, wordBreak: "break-word", lineHeight: 1.4, paddingRight: 16 }}>{parsed.cleanText}</p>
                                ) : null}
                              </>
                            )}

                            {/* Message Timestamp & Status Checks */}
                            {!parsed.isDoc && (
                              <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 4, marginTop: 2, fontSize: "0.68rem", color: "var(--wa-text-secondary)" }}>
                                {isPinned && <Pin size={10} style={{ transform: "rotate(45deg)", color: "var(--wa-accent)" }} />}
                                {isStarred && <Star size={10} style={{ color: "gold", fill: "gold" }} />}
                                <span>{formatMessageTime(message.createdAt)}</span>
                                {isSender && <CheckCheck size={14} style={{ color: isOnline ? "var(--wa-accent-light)" : "var(--wa-text-secondary)" }} />}
                              </div>
                            )}
                          </>
                        )}
                      </>
                    )}
                  </div>

                  {/* Dropdown Options Popup */}
                  {activeMenuId === message._id && (
                    <div style={{ position: "absolute", [isSender ? "right" : "left"]: 0, marginTop: 4, width: 200, background: "var(--wa-panel)", borderRadius: 8, border: "1px solid var(--wa-border)", boxShadow: "0 8px 24px rgba(0,0,0,0.5)", zIndex: 50, overflow: "hidden" }}>
                      <ul style={{ listStyle: "none", margin: 0, padding: "0.3rem 0", fontSize: "0.82rem", color: "var(--wa-text-primary)" }}>
                        <li>
                          <button onClick={() => { setReplyTo(message); setActiveMenuId(null); }} style={{ width: "100%", textAlign: "left", padding: "0.5rem 0.85rem", background: "none", border: "none", color: "var(--wa-text-primary)", cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
                            <Reply size={14} /> Reply
                          </button>
                        </li>
                        <li>
                          <button onClick={() => handleCopyMessage(message.text)} style={{ width: "100%", textAlign: "left", padding: "0.5rem 0.85rem", background: "none", border: "none", color: "var(--wa-text-primary)", cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
                            <Copy size={14} /> Copy
                          </button>
                        </li>
                        <li>
                          <button onClick={() => handleTogglePin(message._id)} style={{ width: "100%", textAlign: "left", padding: "0.5rem 0.85rem", background: "none", border: "none", color: "var(--wa-text-primary)", cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
                            <Pin size={14} /> {isPinned ? "Unpin" : "Pin"}
                          </button>
                        </li>
                        <li>
                          <button onClick={() => handleDeleteForMe(message._id)} style={{ width: "100%", textAlign: "left", padding: "0.5rem 0.85rem", background: "none", border: "none", color: "var(--wa-danger)", cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
                            <Trash size={14} /> Delete for me
                          </button>
                        </li>
                        {isSender && (
                          <li>
                            <button onClick={() => handleDeleteForEveryone(message._id)} style={{ width: "100%", textAlign: "left", padding: "0.5rem 0.85rem", background: "none", border: "none", color: "var(--wa-danger)", cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
                              <Ban size={14} /> Delete for everyone
                            </button>
                          </li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Floating Scroll-to-Bottom / New Messages Indicator */}
      {showScrollBottomBtn && (
        <button
          onClick={() => scrollToBottom(true)}
          style={{
            position: "absolute",
            bottom: 72,
            right: 20,
            background: "var(--wa-panel)",
            color: "var(--wa-accent)",
            border: "1px solid var(--wa-border)",
            borderRadius: 20,
            padding: "0.45rem 0.9rem",
            fontSize: "0.78rem",
            fontWeight: 700,
            cursor: "pointer",
            boxShadow: "0 6px 16px rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            gap: 6,
            zIndex: 40
          }}
        >
          <ChevronDown size={16} /> New messages
        </button>
      )}

      {/* View Once Fullscreen Modal */}
      {activeViewOnceModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.92)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
          <div style={{ position: "absolute", top: 20, right: 20 }}>
            <button onClick={() => setActiveViewOnceModal(null)} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer" }}>
              <X size={28} />
            </button>
          </div>
          <div style={{ textAlign: "center", maxWidth: 500 }}>
            <span style={{ background: "rgba(0,168,132,0.2)", border: "1px solid var(--wa-accent)", color: "var(--wa-accent)", padding: "0.3rem 0.8rem", borderRadius: 20, fontSize: "0.8rem", fontWeight: 700 }}>
              👁️ View Once Media
            </span>
            {activeViewOnceModal.image ? (
              <img src={activeViewOnceModal.image} alt="View once" style={{ maxWidth: "100%", maxHeight: 400, borderRadius: 16, margin: "1.5rem 0", boxShadow: "0 12px 40px rgba(0,0,0,0.6)" }} />
            ) : (
              <p style={{ fontSize: "1.2rem", margin: "2rem 0", color: "var(--wa-text-primary)" }}>
                {parseMessageText(activeViewOnceModal.text).cleanText || "Voice Message (1)"}
              </p>
            )}
            <p style={{ fontSize: "0.82rem", color: "var(--wa-text-secondary)" }}>
              This photo/media will disappear after closing.
            </p>
          </div>
        </div>
      )}

      {/* 4. Message Input Composer */}
      <MessageInput replyTo={replyTo} setReplyTo={setReplyTo} />
    </div>
  );
};

export default ChatContainer;
