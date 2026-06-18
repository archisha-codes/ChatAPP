import { useChatStore } from "../store/useChatStore";
import { useEffect, useRef, useState } from "react";
import ChatHeader from "../components/ChatHeader.jsx";
import MessageInput from "../components/MessageInput.jsx";
import MessageSkeleton from "./skeletons/MessageSkeleton.jsx";
import { useAuthStore } from "../store/useAuthStore.js";
import { formatMessageTime } from "../lib/utils.js";
import { axiosInstance } from "../lib/axios.js";
import toast from "react-hot-toast";
import { 
  Reply, 
  Copy, 
  Forward, 
  Pin, 
  Star, 
  Trash, 
  Info, 
  Sparkles, 
  CheckCheck, 
  CheckSquare, 
  Square, 
  X, 
  ChevronDown 
} from "lucide-react";

const ChatContainer = () => {
  const messageEndRef = useRef(null);
  const { 
    messages, 
    getMessages, 
    isMessagesLoading, 
    selectedUser, 
    subscribeToMessages, 
    unsubscribeFromMessages,
    users
  } = useChatStore();
  const { authUser, theme, onlineUsers } = useAuthStore();

  const isOnline = selectedUser ? onlineUsers.includes(selectedUser._id) : false;

  // Shared reply target state
  const [replyTo, setReplyTo] = useState(null);

  // Caret Menu selection ID
  const [activeMenuId, setActiveMenuId] = useState(null);

  // Local state for interactive message decorations (persisted in LocalStorage)
  const [reactions, setReactions] = useState(() => {
    return JSON.parse(localStorage.getItem("whatsapp_reactions") || "{}");
  });
  const [starredIds, setStarredIds] = useState(() => {
    return new Set(JSON.parse(localStorage.getItem("whatsapp_starred") || "[]"));
  });
  const [pinnedIds, setPinnedIds] = useState(() => {
    return JSON.parse(localStorage.getItem("whatsapp_pinned") || "[]");
  });
  const [deletedIds, setDeletedIds] = useState(() => {
    return new Set(JSON.parse(localStorage.getItem("whatsapp_deleted") || "[]"));
  });

  // Simulated AI assistants and local messages
  const [extraMessages, setExtraMessages] = useState([]);
  const [isAiTyping, setIsAiTyping] = useState(false);

  // Selection state
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());

  // Modal target states
  const [infoMessage, setInfoMessage] = useState(null);
  const [forwardMessage, setForwardMessage] = useState(null);

  const [latestMessageId, setLatestMessageId] = useState(null);

  // Detect dark theme
  const isDarkTheme = [
    "dark", "synthwave", "halloween", "forest", "black", "luxury", "dracula", 
    "business", "night", "coffee", "dim", "sunset"
  ].includes(theme);

  useEffect(() => {
    if (selectedUser?._id) {
      getMessages(selectedUser._id);
      subscribeToMessages();
      setExtraMessages([]); // Clear AI simulator messages for new chats
      return () => unsubscribeFromMessages();
    }
  }, [selectedUser?._id, getMessages, subscribeToMessages, unsubscribeFromMessages]);

  useEffect(() => {
    const allMsgs = [...messages, ...extraMessages];
    if (allMsgs.length) {
      setLatestMessageId(allMsgs[allMsgs.length - 1]._id);
      if (messageEndRef.current) {
        messageEndRef.current.scrollIntoView({ behavior: "smooth", block: "end", inline: "nearest" });
      }
    }
  }, [messages, extraMessages]);

  // Click outside to close options caret menu
  useEffect(() => {
    const handleOutsideClick = () => setActiveMenuId(null);
    window.addEventListener("click", handleOutsideClick);
    return () => window.removeEventListener("click", handleOutsideClick);
  }, []);

  if (isMessagesLoading) {
    return (
      <div className="flex-1 flex flex-col overflow-auto transition-colors duration-500 ease-in-out" data-theme={theme}>
        <ChatHeader />
        <MessageSkeleton />
        <MessageInput replyTo={replyTo} setReplyTo={setReplyTo} />
      </div>
    );
  }

  // Parse Reply Text Prefixes
  const parseMessageText = (text) => {
    if (!text) return { reply: null, cleanText: "" };
    const match = text.match(/^\[ReplyTo:([^:]+):([^\]]*)\]\s*(.*)$/);
    if (match) {
      return {
        reply: {
          senderName: match[1],
          text: match[2]
        },
        cleanText: match[3]
      };
    }
    return { reply: null, cleanText: text };
  };

  // Reactions helper
  const handleAddReaction = (messageId, emoji) => {
    const currentEmoji = reactions[messageId];
    let updated;
    if (currentEmoji === emoji) {
      updated = { ...reactions };
      delete updated[messageId];
    } else {
      updated = { ...reactions, [messageId]: emoji };
    }
    setReactions(updated);
    localStorage.setItem("whatsapp_reactions", JSON.stringify(updated));
    setActiveMenuId(null);
  };

  const handleRemoveReaction = (messageId) => {
    const updated = { ...reactions };
    delete updated[messageId];
    setReactions(updated);
    localStorage.setItem("whatsapp_reactions", JSON.stringify(updated));
  };

  // Copy helper
  const handleCopyMessage = (text) => {
    const parsed = parseMessageText(text);
    navigator.clipboard.writeText(parsed.cleanText);
    toast.success("Message copied to clipboard!");
    setActiveMenuId(null);
  };

  // Pin Helper
  const handleTogglePin = (messageId) => {
    let updated;
    if (pinnedIds.includes(messageId)) {
      updated = pinnedIds.filter(id => id !== messageId);
      toast.success("Message unpinned");
    } else {
      updated = [...pinnedIds, messageId];
      toast.success("Message pinned");
    }
    setPinnedIds(updated);
    localStorage.setItem("whatsapp_pinned", JSON.stringify(updated));
    setActiveMenuId(null);
  };

  // Star Helper
  const handleToggleStar = (messageId) => {
    const updated = new Set(starredIds);
    if (updated.has(messageId)) {
      updated.delete(messageId);
      toast.success("Message unstarred");
    } else {
      updated.add(messageId);
      toast.success("Message starred");
    }
    setStarredIds(updated);
    localStorage.setItem("whatsapp_starred", JSON.stringify(Array.from(updated)));
    setActiveMenuId(null);
  };

  // Delete Helper
  const handleDeleteMessage = (messageId) => {
    const updated = new Set(deletedIds);
    updated.add(messageId);
    setDeletedIds(updated);
    localStorage.setItem("whatsapp_deleted", JSON.stringify(Array.from(updated)));
    setActiveMenuId(null);
    toast.success("Message deleted locally");
  };

  // Scroll to message helper
  const scrollToMessage = (messageId) => {
    const element = document.getElementById(`msg-${messageId}`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
      const bubble = element.querySelector(".chat-bubble");
      if (bubble) {
        bubble.classList.add("ring-4", "ring-amber-500", "scale-105");
        setTimeout(() => {
          bubble.classList.remove("ring-4", "ring-amber-500", "scale-105");
        }, 1500);
      }
    }
  };

  // Ask Meta AI helper
  const handleAskMetaAi = (message) => {
    setActiveMenuId(null);
    setIsAiTyping(true);

    setTimeout(() => {
      setIsAiTyping(false);
      const parsed = parseMessageText(message.text);
      const cleanText = parsed.cleanText.toLowerCase();

      let answer = "";
      if (cleanText.includes("database") || cleanText.includes("db") || cleanText.includes("password") || cleanText.includes("mongodb")) {
        answer = "🔒 Security Check: I noticed database/credentials referenced. Please ensure your MongoDB URL is secured and never share live root credentials in plain text chats. Use environment variables (like MONGODB_URI) instead.";
      } else if (cleanText.includes("url") || cleanText.includes("http") || cleanText.includes("link")) {
        answer = "🌐 Link Analysis: The shared link was scanned. Always double-check domains before clicking to prevent phishing or CSRF attacks. Ensure HTTPS is active.";
      } else if (cleanText.includes("help") || cleanText.includes("how to") || cleanText.includes("error")) {
        answer = "🛠️ Troubleshooting: It looks like you're requesting help or dealing with an error. Try running 'npm run lint' or checking developer console logs for trace details.";
      } else {
        answer = `✨ Meta AI response to: "${parsed.cleanText.substring(0, 30)}..."\n\nI am your virtual assistant! Everything looks operational in your chat workspace. Let me know if you need code generation or UI polishing!`;
      }

      const aiMsg = {
        _id: "ai_" + Date.now(),
        senderId: "meta_ai",
        text: answer,
        createdAt: new Date().toISOString(),
      };
      setExtraMessages(prev => [...prev, aiMsg]);
    }, 1500);
  };

  // Forward helper
  const handleForwardToUser = async (targetUser) => {
    if (!forwardMessage) return;

    try {
      const parsed = parseMessageText(forwardMessage.text);
      await axiosInstance.post(`/messages/send/${targetUser._id}`, {
        text: parsed.cleanText,
        image: forwardMessage.image
      });

      toast.success(`Message forwarded to ${targetUser.fullName}`);

      if (selectedUser?._id === targetUser._id) {
        getMessages(selectedUser._id);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to forward message");
    } finally {
      setForwardMessage(null);
    }
  };

  // Selection modes helpers
  const handleToggleSelectMessage = (messageId) => {
    const updated = new Set(selectedIds);
    if (updated.has(messageId)) {
      updated.delete(messageId);
    } else {
      updated.add(messageId);
    }
    setSelectedIds(updated);
  };

  const handleDeleteSelected = () => {
    const updated = new Set(deletedIds);
    selectedIds.forEach(id => updated.add(id));
    setDeletedIds(updated);
    localStorage.setItem("whatsapp_deleted", JSON.stringify(Array.from(updated)));
    setIsSelectMode(false);
    setSelectedIds(new Set());
    toast.success("Selected messages deleted locally");
  };

  const handleForwardSelected = () => {
    const combinedText = Array.from(selectedIds)
      .map(id => {
        const msg = [...messages, ...extraMessages].find(m => m._id === id);
        return msg ? parseMessageText(msg.text).cleanText : "";
      })
      .filter(Boolean)
      .join("\n");

    const combinedImage = Array.from(selectedIds)
      .map(id => {
        const msg = [...messages, ...extraMessages].find(m => m._id === id);
        return msg ? msg.image : null;
      })
      .find(Boolean);

    setForwardMessage({
      text: combinedText,
      image: combinedImage
    });
    setIsSelectMode(false);
    setSelectedIds(new Set());
  };

  // Filter and sort the messages to display
  const visibleMessages = [...messages, ...extraMessages]
    .filter(msg => !deletedIds.has(msg._id))
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  // Find current chat pinned messages
  const currentChatPinnedMessages = visibleMessages.filter(msg => pinnedIds.includes(msg._id));

  return (
    <>
      <style>{`
        /* Repeating WhatsApp Doodle Background */
        .whatsapp-bg {
          background-color: #efeae2;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Cpath d='M10 10h1v1h-1zm20 20h1v1h-1zm40 10h1v1h-1zm-10-20h1v1h-1zM30 50h1v1h-1zm30 15h1v1h-1zm-40-5c0-1.1.9-2 2-2h6c1.1 0 2 .9 2 2v4c0 1.1-.9 2-2 2h-6c-1.1 0-2-.9-2-2v-4zm38 35c0-1.1.9-2 2-2h6c1.1 0 2 .9 2 2v4c0 1.1-.9 2-2 2h-6c-1.1 0-2-.9-2-2v-4zm-30-21c0-2.8-2.2-5-5-5s-5 2.2-5 5c0 1.3.5 2.5 1.3 3.4l-1.3 2.6 2.6-1.3c.9.8 2.1 1.3 3.4 1.3 2.8 0 5-2.2 5-5zm40 10c0-2.8-2.2-5-5-5s-5 2.2-5 5c0 1.3.5 2.5 1.3 3.4l-1.3 2.6 2.6-1.3c.9.8 2.1 1.3 3.4 1.3 2.8 0 5-2.2 5-5z' fill='%23b4b0a7' fill-opacity='0.12'/%3E%3C/svg%3E");
        }
        .dark-whatsapp-bg {
          background-color: #0b141a;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Cpath d='M10 10h1v1h-1zm20 20h1v1h-1zm40 10h1v1h-1zm-10-20h1v1h-1zM30 50h1v1h-1zm30 15h1v1h-1zm-40-5c0-1.1.9-2 2-2h6c1.1 0 2 .9 2 2v4c0 1.1-.9 2-2 2h-6c-1.1 0-2-.9-2-2v-4zm38 35c0-1.1.9-2 2-2h6c1.1 0 2 .9 2 2v4c0 1.1-.9 2-2 2h-6c-1.1 0-2-.9-2-2v-4zm-30-21c0-2.8-2.2-5-5-5s-5 2.2-5 5c0 1.3.5 2.5 1.3 3.4l-1.3 2.6 2.6-1.3c.9.8 2.1 1.3 3.4 1.3 2.8 0 5-2.2 5-5zm40 10c0-2.8-2.2-5-5-5s-5 2.2-5 5c0 1.3.5 2.5 1.3 3.4l-1.3 2.6 2.6-1.3c.9.8 2.1 1.3 3.4 1.3 2.8 0 5-2.2 5-5z' fill='%23ffffff' fill-opacity='0.03'/%3E%3C/svg%3E");
        }

        /* Message pop bounce */
        @keyframes messageAppear {
          0% { opacity: 0; transform: scale(0.9) translateY(10px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        .message-anim {
          animation: messageAppear 0.25s cubic-bezier(0.1, 0.8, 0.25, 1) forwards;
        }

        /* Shimmer background for attachment loader */
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .attachment-shimmer {
          background: linear-gradient(90deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.05) 100%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
        }
      `}</style>

      <div className="flex-1 flex flex-col overflow-auto bg-base-100 text-base-content relative transition-colors duration-300">
        
        {/* WhatsApp Background Wallpaper Pattern */}
        <div className={`absolute inset-0 pointer-events-none ${isDarkTheme ? 'dark-whatsapp-bg' : 'whatsapp-bg'}`} />

        <ChatHeader />

        {/* Pinned Messages Header Bar */}
        {currentChatPinnedMessages.length > 0 && (
          <div className="bg-base-200/95 border-b border-base-300 px-4 py-2.5 flex items-center justify-between text-xs z-20 relative select-none shadow-sm backdrop-blur">
            <div 
              className="flex items-center gap-2 overflow-hidden flex-1 cursor-pointer" 
              onClick={() => scrollToMessage(currentChatPinnedMessages[currentChatPinnedMessages.length - 1]._id)}
            >
              <Pin size={13} className="rotate-45 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">Pinned:</span>
              <span className="truncate text-base-content/80 font-medium">
                {parseMessageText(currentChatPinnedMessages[currentChatPinnedMessages.length - 1].text).cleanText || "📷 Image attachment"}
              </span>
            </div>
            <button 
              onClick={() => handleTogglePin(currentChatPinnedMessages[currentChatPinnedMessages.length - 1]._id)} 
              className="p-1 rounded-full hover:bg-base-300/80 text-base-content/50 ml-2 transition-colors"
              title="Unpin message"
            >
              <X size={12} />
            </button>
          </div>
        )}

        {/* Messages List Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 relative z-10">
          {visibleMessages.map((message) => {
            const isSender = message.senderId === authUser._id;
            const parsed = parseMessageText(message.text);
            const reaction = reactions[message._id];
            const isStarred = starredIds.has(message._id);
            const isPinned = pinnedIds.includes(message._id);
            const isSelected = selectedIds.has(message._id);

            return (
              <div
                key={message._id}
                id={`msg-${message._id}`}
                className={`flex items-end gap-2.5 ${isSender ? "justify-end" : "justify-start"} message-anim`}
              >
                {/* Multi-select Checkbox */}
                {isSelectMode && (
                  <button
                    onClick={() => handleToggleSelectMessage(message._id)}
                    className="mr-1 text-emerald-600 dark:text-emerald-400 self-center hover:scale-110 transition-transform"
                  >
                    {isSelected ? <CheckSquare size={20} className="fill-current text-emerald-500" /> : <Square size={20} />}
                  </button>
                )}

                {/* Receiver Avatar (only show if not sender & not Meta AI bot) */}
                {!isSender && message.senderId !== "meta_ai" && (
                  <div className="avatar shrink-0 mb-1">
                    <div className="w-8 h-8 rounded-full border border-gray-300/50 dark:border-gray-700/50">
                      <img
                        src={selectedUser?.profilePic || "/avatar.png"}
                        alt="profile"
                        className="object-cover w-8 h-8"
                      />
                    </div>
                  </div>
                )}

                {/* Meta AI Bot Avatar */}
                {message.senderId === "meta_ai" && (
                  <div className="avatar shrink-0 mb-1">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white text-[10px] font-bold shadow-md">
                      AI
                    </div>
                  </div>
                )}

                {/* Message Bubble Wrapper (with options click trigger) */}
                <div 
                  className="relative group max-w-[85%] sm:max-w-[70%]"
                  onClick={() => {
                    if (isSelectMode) {
                      handleToggleSelectMessage(message._id);
                    }
                  }}
                >
                  
                  {/* Dropdown Options Caret Menu Trigger */}
                  {!isSelectMode && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenuId(activeMenuId === message._id ? null : message._id);
                      }}
                      className="absolute top-1.5 right-1.5 p-1 rounded-full bg-transparent text-base-content/40 hover:text-base-content hover:bg-base-300/50 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity duration-200 z-20"
                      aria-label="Message options"
                    >
                      <ChevronDown size={14} />
                    </button>
                  )}

                  {/* Message Bubble Container */}
                  <div
                    className={`
                      chat-bubble flex flex-col relative
                      shadow-[0_1px_0.5px_rgba(0,0,0,0.13)]
                      px-3 py-2 text-sm select-text cursor-pointer
                      transition-all duration-150
                      ${isSender 
                        ? `rounded-2xl rounded-tr-none ${isDarkTheme ? "bg-[#005c4b] text-[#e9edef]" : "bg-[#d9fdd3] text-[#111b21]"}`
                        : (message.senderId === "meta_ai"
                          ? "rounded-2xl rounded-tl-none bg-gradient-to-tr from-blue-900/90 to-indigo-900/90 text-white border border-blue-500/30"
                          : `rounded-2xl rounded-tl-none border border-gray-200/50 dark:border-transparent ${isDarkTheme ? "bg-[#202c33] text-[#e9edef]" : "bg-[#ffffff] text-[#111b21]"}`)
                      }
                    `}
                  >
                    
                    {/* Meta AI Heading */}
                    {message.senderId === "meta_ai" && (
                      <span className="text-[10px] font-extrabold text-blue-400 mb-1 select-none flex items-center gap-1">
                        <Sparkles size={10} className="fill-current animate-pulse" /> Meta AI
                      </span>
                    )}

                    {/* Replied-to Message Rendering */}
                    {parsed.reply && (
                      <div className="mb-1.5 p-1.5 bg-black/5 dark:bg-white/5 border-l-4 border-emerald-500 rounded text-xs select-none text-base-content/85 max-w-full">
                        <span className="font-semibold block text-emerald-600 dark:text-emerald-400 truncate">
                          {parsed.reply.senderName}
                        </span>
                        <span className="truncate block mt-0.5 text-base-content/70">
                          {parsed.reply.text}
                        </span>
                      </div>
                    )}

                    {/* Message Image Attachment */}
                    {message.image && (
                      <div className="relative rounded-lg overflow-hidden mb-1.5 max-w-full">
                        <img
                          src={message.image}
                          alt="Attachment"
                          className="max-h-64 sm:max-h-72 w-full object-cover transition-transform duration-300 hover:scale-[1.02] cursor-zoom-in"
                          loading="lazy"
                        />
                      </div>
                    )}

                    {/* Message Text */}
                    {parsed.cleanText && (
                      <p className="break-words leading-relaxed pr-8 whitespace-pre-wrap">{parsed.cleanText}</p>
                    )}

                    {/* Message Metadata Footer Row (Time, Star, Pin, Checks) */}
                    <div className="flex items-center justify-end gap-1.5 mt-1 self-end text-[10px] opacity-65 select-none font-medium">
                      
                      {/* Pin Icon */}
                      {isPinned && <Pin size={10} className="rotate-45 text-emerald-500 fill-current" />}

                      {/* Star Icon */}
                      {isStarred && <Star size={10} className="text-yellow-500 fill-current" />}

                      {/* Time */}
                      <span>{formatMessageTime(message.createdAt)}</span>

                      {/* Double blue/grey checkmarks (Only for user sent messages) */}
                      {isSender && (
                        <span>
                          {isOnline ? (
                            <CheckCheck size={14} className="text-[#53bdeb]" />
                          ) : (
                            <CheckCheck size={14} className="text-base-content/40" />
                          )}
                        </span>
                      )}
                    </div>

                    {/* Reaction Pill overlay */}
                    {reaction && (
                      <button
                        onClick={() => handleRemoveReaction(message._id)}
                        className="absolute -bottom-2.5 right-2 px-1.5 py-0.5 rounded-full bg-base-100 border border-base-300 shadow-md flex items-center justify-center text-xs hover:scale-110 active:scale-95 transition-transform z-10"
                        title="Remove reaction"
                      >
                        <span>{reaction}</span>
                      </button>
                    )}
                  </div>

                  {/* Dropdown Options Menu Popup */}
                  {activeMenuId === message._id && (
                    <div 
                      className={`absolute ${isSender ? "right-0" : "left-0"} mt-1 w-52 sm:w-56 bg-base-100 rounded-xl shadow-2xl border border-base-300 z-50 overflow-hidden animate-fadeSlideInBounce`}
                      onClick={(e) => e.stopPropagation()} // Keep dropdown open when clicking inside
                    >
                      {/* Reactions Row */}
                      <div className="flex justify-between items-center px-3 py-2 bg-base-200/50 border-b border-base-300">
                        {["👍", "❤️", "😂", "😮", "😢", "🙏"].map(emoji => (
                          <button
                            key={emoji}
                            onClick={() => handleAddReaction(message._id, emoji)}
                            className="hover:scale-135 transition-transform p-0.5 text-lg"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>

                      {/* Options List */}
                      <ul className="py-1 text-xs sm:text-sm text-base-content font-medium">
                        <li>
                          <button 
                            onClick={() => { setReplyTo(message); setActiveMenuId(null); }}
                            className="w-full text-left px-4 py-2 hover:bg-base-200 flex items-center gap-2.5 transition-colors"
                          >
                            <Reply size={15} /> Reply
                          </button>
                        </li>
                        <li>
                          <button 
                            onClick={() => handleCopyMessage(message.text)}
                            className="w-full text-left px-4 py-2 hover:bg-base-200 flex items-center gap-2.5 transition-colors"
                          >
                            <Copy size={15} /> Copy
                          </button>
                        </li>
                        <li>
                          <button 
                            onClick={() => { setForwardMessage(message); setActiveMenuId(null); }}
                            className="w-full text-left px-4 py-2 hover:bg-base-200 flex items-center gap-2.5 transition-colors"
                          >
                            <Forward size={15} /> Forward
                          </button>
                        </li>
                        <li>
                          <button 
                            onClick={() => handleTogglePin(message._id)}
                            className="w-full text-left px-4 py-2 hover:bg-base-200 flex items-center gap-2.5 transition-colors"
                          >
                            <Pin size={15} className="rotate-45" /> {isPinned ? "Unpin" : "Pin"}
                          </button>
                        </li>
                        <li>
                          <button 
                            onClick={() => handleToggleStar(message._id)}
                            className="w-full text-left px-4 py-2 hover:bg-base-200 flex items-center gap-2.5 transition-colors"
                          >
                            <Star size={15} /> {isStarred ? "Unstar" : "Star"}
                          </button>
                        </li>
                        {message.text && message.senderId !== "meta_ai" && (
                          <li>
                            <button 
                              onClick={() => handleAskMetaAi(message)}
                              className="w-full text-left px-4 py-2 hover:bg-base-200 flex items-center gap-2.5 text-blue-600 dark:text-blue-400 font-semibold transition-colors"
                            >
                              <Sparkles size={15} className="fill-current text-blue-500 animate-pulse" /> Ask Meta AI
                            </button>
                          </li>
                        )}
                        <li>
                          <button 
                            onClick={() => { 
                              setIsSelectMode(true); 
                              setSelectedIds(new Set([message._id])); 
                              setActiveMenuId(null); 
                            }}
                            className="w-full text-left px-4 py-2 hover:bg-base-200 flex items-center gap-2.5 transition-colors"
                          >
                            <CheckSquare size={15} /> Select
                          </button>
                        </li>
                        <li>
                          <button 
                            onClick={() => { setInfoMessage(message); setActiveMenuId(null); }}
                            className="w-full text-left px-4 py-2 hover:bg-base-200 flex items-center gap-2.5 transition-colors"
                          >
                            <Info size={15} /> Message info
                          </button>
                        </li>
                        <li className="border-t border-base-300">
                          <button 
                            onClick={() => handleDeleteMessage(message._id)}
                            className="w-full text-left px-4 py-2 hover:bg-red-500 hover:text-white flex items-center gap-2.5 text-red-500 font-bold transition-colors"
                          >
                            <Trash size={15} /> Delete
                          </button>
                        </li>
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Simulated AI Typing bubble */}
          {isAiTyping && (
            <div className="flex items-end gap-2.5 justify-start message-anim">
              <div className="avatar shrink-0 mb-1">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white text-[10px] font-bold shadow-md">
                  AI
                </div>
              </div>
              <div className="chat-bubble rounded-2xl rounded-tl-none bg-gradient-to-tr from-blue-900/90 to-indigo-900/90 text-white border border-blue-500/30 px-3.5 py-2 text-xs">
                <span className="text-[10px] font-extrabold text-blue-400 mb-1 select-none flex items-center gap-1">
                  <Sparkles size={10} className="fill-current animate-pulse" /> Meta AI
                </span>
                <span className="flex items-center gap-1 text-xs opacity-75 font-semibold">
                  typing<span className="animate-bounce">.</span><span className="animate-bounce" style={{ animationDelay: '0.2s' }}>.</span><span className="animate-bounce" style={{ animationDelay: '0.4s' }}>.</span>
                </span>
              </div>
            </div>
          )}

          <div ref={messageEndRef} />
        </div>

        {/* Selection bottom bar */}
        {isSelectMode && (
          <div className="bg-emerald-700 dark:bg-emerald-900 text-white px-5 py-3.5 flex items-center justify-between shadow-2xl z-30 relative select-none animate-fadeSlideInBounce duration-300">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => { setIsSelectMode(false); setSelectedIds(new Set()); }}
                className="p-1.5 rounded-full hover:bg-emerald-800 dark:hover:bg-emerald-950 transition-colors"
                title="Cancel selection"
              >
                <X size={18} />
              </button>
              <span className="font-bold text-sm">{selectedIds.size} Selected</span>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={handleDeleteSelected}
                disabled={selectedIds.size === 0}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow"
              >
                <Trash size={13} /> Delete
              </button>
              <button 
                onClick={handleForwardSelected}
                disabled={selectedIds.size === 0}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-800 hover:bg-emerald-950 text-white text-xs font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow"
              >
                <Forward size={13} /> Forward
              </button>
            </div>
          </div>
        )}

        <MessageInput replyTo={replyTo} setReplyTo={setReplyTo} />

        {/* Info Modal */}
        {infoMessage && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-base-100 border border-base-300 rounded-3xl w-full max-w-sm p-6 shadow-2xl relative animate-fadeSlideInBounce duration-300 text-base-content">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2 border-b border-base-300 pb-2.5">
                <Info className="text-emerald-600 dark:text-emerald-400" size={20} /> Message Info
              </h3>
              
              <div className="space-y-4">
                <div className="p-3 bg-base-200 rounded-xl border border-base-300/40">
                  <span className="text-[10px] text-base-content/50 block font-semibold mb-1 uppercase tracking-wider">Message Content</span>
                  <p className="text-sm font-semibold break-words leading-relaxed">
                    {parseMessageText(infoMessage.text).cleanText || "📷 Attachment image"}
                  </p>
                  {infoMessage.image && (
                    <img src={infoMessage.image} alt="Attachment" className="mt-2.5 max-h-32 rounded-lg object-cover w-full" />
                  )}
                </div>
                
                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div>
                    <span className="text-[10px] text-base-content/50 block font-semibold uppercase tracking-wider">Sender</span>
                    <span className="text-sm font-bold mt-0.5 block">
                      {infoMessage.senderId === authUser._id ? "You" : (selectedUser?.fullName || "User")}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-base-content/50 block font-semibold uppercase tracking-wider">Status</span>
                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 flex items-center gap-1">
                      <CheckCheck size={14} className="text-[#53bdeb]" /> Read
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[10px] text-base-content/50 block font-semibold uppercase tracking-wider">Sent At</span>
                    <span className="text-xs font-semibold block mt-0.5 text-base-content/85">
                      {new Date(infoMessage.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 flex justify-end">
                <button 
                  onClick={() => setInfoMessage(null)} 
                  className="btn btn-sm btn-outline border-base-300 rounded-full hover:bg-emerald-600 hover:border-emerald-600 hover:text-white"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Forward Contacts Modal */}
        {forwardMessage && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-base-100 border border-base-300 rounded-3xl w-full max-w-xs p-5 shadow-2xl animate-fadeSlideInBounce duration-300 text-base-content">
              <h3 className="text-base font-extrabold mb-3 flex items-center gap-2 border-b border-base-300 pb-2.5">
                <Forward className="text-emerald-600 dark:text-emerald-400" size={18} /> Forward Message
              </h3>
              
              <p className="text-xs text-base-content/50 mb-3 font-semibold">Select a contact to forward:</p>
              
              <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
                {users.length === 0 ? (
                  <p className="text-xs text-base-content/40 text-center py-4 font-medium">No contacts available</p>
                ) : (
                  users.map(u => (
                    <button
                      key={u._id}
                      onClick={() => handleForwardToUser(u)}
                      className="w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-base-200 transition-colors text-left"
                    >
                      <img 
                        src={u.profilePic || "/avatar.png"} 
                        alt={u.fullName} 
                        className="w-8 h-8 rounded-full object-cover border border-base-300" 
                      />
                      <span className="font-bold text-xs truncate flex-1">{u.fullName}</span>
                    </button>
                  ))
                )}
              </div>
              
              <div className="mt-5 flex justify-end border-t border-base-300 pt-3">
                <button 
                  onClick={() => setForwardMessage(null)} 
                  className="btn btn-xs sm:btn-sm btn-outline border-base-300 rounded-full hover:bg-red-500 hover:border-red-500 hover:text-white font-bold"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default ChatContainer;
