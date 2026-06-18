import { useRef, useState, useEffect } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { X, Image, Send } from "lucide-react";

const MessageInput = ({ replyTo, setReplyTo }) => {
  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [shakeSend, setShakeSend] = useState(false);
  const fileInputRef = useRef(null);
  
  const { sendMessage, selectedUser } = useChatStore();
  const { authUser } = useAuthStore();

  // Manage showing preview with fade and scale
  useEffect(() => {
    if (imagePreview) {
      setShowPreview(true);
    } else {
      const timeout = setTimeout(() => setShowPreview(false), 300);
      return () => clearTimeout(timeout);
    }
  }, [imagePreview]);

  // Handle disabled send button shake animation trigger
  const handleSendClick = (e) => {
    if (!text.trim() && !imagePreview) {
      e.preventDefault();
      // Trigger shake animation
      setShakeSend(true);
      setTimeout(() => setShakeSend(false), 500);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file?.type.startsWith("image/")) {
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim() && !imagePreview) return;

    try {
      let messageContent = text.trim();

      // If we are replying to a message, prefix it
      if (replyTo) {
        const senderName = replyTo.senderId === authUser._id ? "You" : (selectedUser?.fullName || "User");
        const replySnippet = replyTo.text ? replyTo.text.substring(0, 60) : (replyTo.image ? "📷 Image" : "");
        messageContent = `[ReplyTo:${senderName}:${replySnippet}] ${messageContent}`;
        if (setReplyTo) setReplyTo(null);
      }

      await sendMessage({
        text: messageContent,
        image: imagePreview,
      });

      setText("");
      setImagePreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  return (
    <>
      <style>{`
        /* Image preview fade & scale */
        .preview-enter {
          opacity: 0;
          transform: scale(0.95);
        }
        .preview-enter-active {
          opacity: 1;
          transform: scale(1);
          transition: opacity 300ms ease, transform 300ms ease;
        }
        .preview-exit {
          opacity: 1;
          transform: scale(1);
        }
        .preview-exit-active {
          opacity: 0;
          transform: scale(0.95);
          transition: opacity 300ms ease, transform 300ms ease;
          pointer-events: none;
        }

        /* Input glow pulse on focus */
        @keyframes inputGlowPulse {
          0%, 100% {
            box-shadow: 0 0 6px 2px rgba(34, 197, 94, 0.4);
          }
          50% {
            box-shadow: 0 0 10px 4px rgba(34, 197, 94, 0.6);
          }
        }
        .whatsapp-input:focus {
          animation: inputGlowPulse 2.5s ease-in-out infinite;
          border-color: #22c55e; /* green-500 */
        }

        /* Buttons hover and focus effects */
        .btn-animated {
          transition: background-color 0.3s ease, color 0.3s ease, transform 0.2s ease, box-shadow 0.2s ease;
        }
        .btn-animated:hover:not(:disabled),
        .btn-animated:focus-visible:not(:disabled) {
          transform: scale(1.05);
          box-shadow: 0 4px 10px rgba(34, 197, 94, 0.3);
        }
        .btn-animated:active:not(:disabled) {
          transform: scale(0.95);
        }

        /* Send button shake when disabled and clicked */
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-5px); }
          40%, 80% { transform: translateX(5px); }
        }
        .shake {
          animation: shake 0.5s ease;
        }

        /* Placeholder color transition */
        input::placeholder {
          transition: color 0.3s ease;
        }
        input:focus::placeholder {
          color: rgba(34, 197, 94, 0.5);
        }
      `}</style>

      <div className="p-4 w-full bg-base-100 border-t border-base-300 text-base-content z-20">
        
        {/* Reply Preview Bar */}
        {replyTo && (
          <div className="mb-3 p-3 bg-base-200 border-l-4 border-emerald-500 rounded-r-lg flex justify-between items-center text-sm shadow-sm animate-fadeSlideInBounce duration-300">
            <div className="flex flex-col min-w-0">
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                Replying to {replyTo.senderId === authUser._id ? "You" : (selectedUser?.fullName || "User")}
              </span>
              <span className="text-base-content/70 truncate text-xs mt-0.5">
                {replyTo.text || (replyTo.image ? "📷 Image attachment" : "Attachment")}
              </span>
            </div>
            <button
              onClick={() => setReplyTo && setReplyTo(null)}
              type="button"
              className="p-1 rounded-full hover:bg-base-300 text-base-content/50 transition-colors"
              aria-label="Cancel reply"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {(imagePreview || showPreview) && (
          <div
            className={`mb-3 flex items-center gap-3 
              ${imagePreview ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"}
              transition-all duration-300 ease-in-out
            `}
          >
            <div className="relative group">
              <img
                src={imagePreview || ""}
                alt="Preview"
                className="w-24 h-24 sm:w-28 sm:h-28 object-cover rounded-lg shadow-lg border border-gray-300 dark:border-gray-700 transition-transform duration-300 group-hover:scale-[1.03]"
                draggable={false}
              />
              <button
                onClick={removeImage}
                type="button"
                aria-label="Remove image preview"
                className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 flex items-center justify-center shadow-md
                  hover:bg-red-500 hover:text-white transition transform active:scale-90"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSendMessage} className="flex items-center gap-3">
          <div className="flex-1 flex gap-2">
            <input
              type="text"
              placeholder="Type a message..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full rounded-full border border-base-300 bg-base-200
                px-5 py-2.5
                placeholder:text-base-content/50
                focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1
                transition-all duration-300 whatsapp-input text-sm"
            />
            <input
              type="file"
              accept="image/*"
              className="hidden"
              ref={fileInputRef}
              onChange={handleImageChange}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex btn btn-circle justify-center items-center btn-sm
                bg-transparent border border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400
                hover:bg-emerald-100 dark:hover:bg-emerald-800 hover:text-emerald-600 dark:hover:text-emerald-300
                active:scale-90 transition-transform duration-200 btn-animated"
              aria-label="Upload image"
            >
              <Image size={18} />
            </button>
          </div>
          <button
            type="submit"
            disabled={!text.trim() && !imagePreview}
            onClick={handleSendClick}
            className={`btn btn-circle btn-md flex justify-center items-center
              bg-emerald-600 text-white disabled:bg-emerald-300 disabled:text-white/70
              hover:bg-emerald-700 active:scale-90 transition-transform duration-200
              shadow-md btn-animated
              text-emerald-100
              size-10
              min-h-10
              h-10
              w-10
              ${shakeSend ? "shake" : ""}`}
            aria-label="Send message"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </>
  );
};

export default MessageInput;
