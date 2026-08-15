import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import { useCallStore } from "../store/useCallStore";
import { Phone, Video, Search, ArrowLeft, Edit2, Check, X } from "lucide-react";

const ChatHeader = () => {
  const { selectedUser, setSelectedUser, getDisplayName, setCustomNickname } = useChatStore();
  const { initiateCall } = useCallStore();
  const { onlineUsers } = useAuthStore();
  const [showEditModal, setShowEditModal] = useState(false);
  const [nicknameInput, setNicknameInput] = useState("");

  if (!selectedUser) return null;

  const isOnline = onlineUsers.includes(selectedUser._id);
  const displayName = getDisplayName(selectedUser);

  const handleOpenEdit = () => {
    setNicknameInput(displayName);
    setShowEditModal(true);
  };

  const handleSaveNickname = (e) => {
    e.preventDefault();
    setCustomNickname(selectedUser._id, nicknameInput);
    setShowEditModal(false);
  };

  return (
    <>
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0.6rem 1.25rem",
          background: "var(--wa-panel)",
          borderBottom: "1px solid var(--wa-border)",
          color: "var(--wa-text-primary)",
          fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          flexShrink: 0,
          zIndex: 20
        }}
      >
        {/* Left: Back Button + Avatar + User Info */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>

          {/* Back Button to return to contact list */}
          <button
            onClick={() => setSelectedUser(null)}
            style={{
              background: "none",
              border: "none",
              color: "var(--wa-accent)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 4,
              padding: "0.3rem 0.5rem",
              borderRadius: 6
            }}
            title="Back to Contacts"
          >
            <ArrowLeft size={20} />
            <span style={{ fontSize: "0.82rem", fontWeight: 600 }}>Back</span>
          </button>

          {/* Profile Avatar */}
          <div style={{ position: "relative" }}>
            <img
              src={selectedUser.profilePic || "/avatar.png"}
              alt={displayName}
              style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover" }}
            />
            {isOnline && (
              <span
                style={{
                  position: "absolute",
                  bottom: 0,
                  right: 0,
                  width: 11,
                  height: 11,
                  borderRadius: "50%",
                  background: "#25d366",
                  border: "2px solid #202c33"
                }}
              />
            )}
          </div>

          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <h3 style={{ fontSize: "0.95rem", fontWeight: 600, margin: 0, color: "#e9edef" }}>
                {displayName}
              </h3>
              <button
                onClick={handleOpenEdit}
                style={{
                  background: "none",
                  border: "none",
                  color: "#8696a0",
                  cursor: "pointer",
                  padding: 2,
                  display: "flex",
                  alignItems: "center"
                }}
                title="Edit Contact Name"
              >
                <Edit2 size={14} />
              </button>
            </div>
            <p style={{ fontSize: "0.75rem", margin: "2px 0 0", color: isOnline ? "#00a884" : "#8696a0" }}>
              {isOnline ? "online" : "last seen recently"}
            </p>
          </div>
        </div>

        {/* Right Actions: Voice Call, Video Call, Search */}
        <div style={{ display: "flex", alignItems: "center", gap: "1.1rem", color: "#aebac1" }}>
          <button
            onClick={() => initiateCall(selectedUser, "voice")}
            style={{ background: "none", border: "none", color: "#aebac1", cursor: "pointer", display: "flex" }}
            title="Voice Call"
          >
            <Phone size={20} />
          </button>

          <button
            onClick={() => initiateCall(selectedUser, "video")}
            style={{ background: "none", border: "none", color: "#aebac1", cursor: "pointer", display: "flex" }}
            title="Video Call"
          >
            <Video size={21} />
          </button>

          <button
            style={{ background: "none", border: "none", color: "#aebac1", cursor: "pointer", display: "flex" }}
            title="Search in conversation"
          >
            <Search size={20} />
          </button>
        </div>
      </header>

      {/* Edit Nickname Modal */}
      {showEditModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(0, 0, 0, 0.75)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem"
          }}
        >
          <div
            style={{
              background: "#202c33",
              borderRadius: 16,
              width: "100%",
              maxWidth: 380,
              padding: "1.5rem",
              border: "1px solid #222d34",
              boxShadow: "0 16px 40px rgba(0,0,0,0.6)"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700, margin: 0, color: "#e9edef" }}>
                Edit Contact Name
              </h3>
              <button
                onClick={() => setShowEditModal(false)}
                style={{ background: "none", border: "none", color: "#8696a0", cursor: "pointer" }}
              >
                <X size={20} />
              </button>
            </div>

            <p style={{ fontSize: "0.82rem", color: "#8696a0", marginBottom: "1rem" }}>
              Set a custom nickname for <strong>{selectedUser.fullName}</strong>. This name will only be visible to you.
            </p>

            <form onSubmit={handleSaveNickname}>
              <input
                type="text"
                placeholder="Enter custom nickname"
                value={nicknameInput}
                onChange={(e) => setNicknameInput(e.target.value)}
                autoFocus
                style={{
                  width: "100%",
                  background: "#111b21",
                  border: "1px solid #00a884",
                  borderRadius: 10,
                  padding: "0.75rem 1rem",
                  color: "#e9edef",
                  fontSize: "0.9rem",
                  outline: "none",
                  marginBottom: "1.25rem"
                }}
              />

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <button
                  type="button"
                  onClick={() => {
                    setCustomNickname(selectedUser._id, "");
                    setShowEditModal(false);
                  }}
                  style={{
                    padding: "0.5rem 1rem",
                    background: "transparent",
                    border: "1px solid #f15c6d",
                    color: "#f15c6d",
                    borderRadius: 20,
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    cursor: "pointer"
                  }}
                >
                  Reset Name
                </button>

                <button
                  type="submit"
                  style={{
                    padding: "0.5rem 1.25rem",
                    background: "#00a884",
                    border: "none",
                    color: "#fff",
                    borderRadius: 20,
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    cursor: "pointer"
                  }}
                >
                  Save Name
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatHeader;
