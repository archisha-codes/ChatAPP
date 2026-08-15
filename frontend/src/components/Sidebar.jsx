import { useEffect, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { useCallStore } from "../store/useCallStore";
import SidebarSkeleton from "./skeletons/SidebarSkeleton";
import StatusViewer from "./StatusViewer";
import {
  Search,
  Plus,
  MoreVertical,
  Pin,
  CheckCheck,
  Archive,
  ArchiveRestore,
  Phone,
  Video,
  CircleDashed,
  ArrowDownLeft,
  ArrowUpRight
} from "lucide-react";

const Sidebar = () => {
  const {
    getUsers,
    users,
    selectedUser,
    setSelectedUser,
    isUsersLoading,
    activeTab,
    setActiveTab,
    archivedUserIds,
    toggleArchiveUser,
    statuses,
    addStatus,
    getDisplayName,
    lastMessagesMap,
    unreadCountsMap
  } = useChatStore();

  const { callHistory, getCallHistory, initiateCall } = useCallStore();
  const { onlineUsers, authUser } = useAuthStore();
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all"); // "all" | "unread" | "favourites" | "groups"
  const [activeStory, setActiveStory] = useState(null);
  const [showAddStatusModal, setShowAddStatusModal] = useState(false);
  const [newStatusCaption, setNewStatusCaption] = useState("");

  const totalUnread = Object.values(unreadCountsMap || {}).reduce((a, b) => a + (b || 0), 0);

  useEffect(() => {
    getUsers();
  }, [getUsers]);

  useEffect(() => {
    if (activeTab === "calls") {
      getCallHistory();
    }
  }, [activeTab, getCallHistory]);

  // Helper to format last message snippet
  const getLastMessageSnippet = (lastMsg) => {
    if (!lastMsg) return null;
    const txt = lastMsg.text || "";
    if (txt.includes("[VoiceNote")) return "🎤 Voice note";
    if (txt.includes("[Location")) return "📍 Location";
    if (txt.includes("[ViewOnce]")) return "🔒 View once message";
    if (lastMsg.image) return "📷 Photo";
    if (txt) return txt.replace(/\[ReplyTo:[^\]]+\]\s*/, "");
    return "Message";
  };

  // Helper to format last message timestamp
  const formatLastMsgTime = (lastMsg) => {
    if (!lastMsg || !lastMsg.createdAt) return "";
    const date = new Date(lastMsg.createdAt);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    if (isToday) {
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
    return date.toLocaleDateString([], { month: "short", day: "numeric" });
  };

  // Filter & Sort Users List (most recent chat at top)
  const activeChats = users.filter((u) => !archivedUserIds.has(u._id));
  const archivedChats = users.filter((u) => archivedUserIds.has(u._id));

  const currentDisplayList = activeTab === "archived" ? archivedChats : activeChats;

  const filteredUsers = currentDisplayList
    .filter((user) => {
      const dName = getDisplayName(user);
      const matchesSearch = dName.toLowerCase().includes(search.toLowerCase()) || user.email.toLowerCase().includes(search.toLowerCase());
      if (!matchesSearch) return false;
      if (activeFilter === "unread") {
        return (unreadCountsMap[user._id] || 0) > 0;
      }
      return true;
    })
    .sort((a, b) => {
      const msgA = lastMessagesMap[a._id];
      const msgB = lastMessagesMap[b._id];
      const timeA = msgA ? new Date(msgA.createdAt).getTime() : 0;
      const timeB = msgB ? new Date(msgB.createdAt).getTime() : 0;
      return timeB - timeA;
    });

  const handleCreateStatus = (e) => {
    e.preventDefault();
    if (!newStatusCaption.trim()) return;
    addStatus(newStatusCaption);
    setNewStatusCaption("");
    setShowAddStatusModal(false);
  };

  if (isUsersLoading) return <SidebarSkeleton />;

  return (
    <aside
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        background: "var(--wa-bg)",
        color: "var(--wa-text-primary)",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
      }}
    >
      {/* ─── Sidebar Top Header ───────────────────────────────────── */}
      <div
        style={{
          padding: "0.85rem 1rem 0.5rem",
          background: "var(--wa-bg)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0
        }}
      >
        <h2 style={{ fontSize: "1.35rem", fontWeight: 700, margin: 0, color: "var(--wa-text-primary)" }}>
          WhatsApp
        </h2>

        {/* Top Right Action Icons: New Chat +, Menu ⋮ */}
        <div style={{ display: "flex", alignItems: "center", gap: "1.1rem", color: "var(--wa-text-secondary)" }}>
          <button
            onClick={() => setActiveTab("chats")}
            style={{ background: "none", border: "none", color: "var(--wa-text-secondary)", cursor: "pointer", display: "flex", padding: 2 }}
            title="New Chat"
          >
            <Plus size={22} />
          </button>
          <button
            onClick={() => setActiveTab(activeTab === "archived" ? "chats" : "archived")}
            style={{ background: "none", border: "none", color: "var(--wa-text-secondary)", cursor: "pointer", display: "flex", padding: 2 }}
            title="Menu options"
          >
            <MoreVertical size={20} />
          </button>
        </div>
      </div>

      {/* ─── Search Bar ────────────────────────────────────────── */}
      <div style={{ padding: "0.5rem 0.85rem", background: "var(--wa-bg)", flexShrink: 0 }}>
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            background: "var(--wa-panel)",
            borderRadius: 8,
            padding: "0.45rem 0.85rem"
          }}
        >
          <Search size={16} style={{ color: "var(--wa-text-secondary)", marginRight: 10 }} />
          <input
            type="text"
            placeholder="Search or start a new chat"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: "100%",
              background: "transparent",
              border: "none",
              color: "var(--wa-text-primary)",
              fontSize: "0.85rem",
              outline: "none"
            }}
          />
        </div>
      </div>

      {/* ─── Filter Pills (All, Unread 99, Favourites, Groups 47) ──── */}
      {activeTab === "chats" && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.45rem",
            padding: "0.25rem 0.85rem 0.65rem",
            overflowX: "auto",
            flexShrink: 0
          }}
        >
          {/* All */}
          <button
            onClick={() => setActiveFilter("all")}
            style={{
              padding: "0.35rem 0.85rem",
              borderRadius: 18,
              background: activeFilter === "all" ? "var(--wa-accent)" : "var(--wa-panel)",
              border: "none",
              color: activeFilter === "all" ? "var(--wa-bg)" : "var(--wa-text-secondary)",
              fontSize: "0.78rem",
              fontWeight: 600,
              cursor: "pointer",
              whiteSpace: "nowrap"
            }}
          >
            All
          </button>

          {/* Unread */}
          <button
            onClick={() => setActiveFilter("unread")}
            style={{
              padding: "0.35rem 0.85rem",
              borderRadius: 18,
              background: activeFilter === "unread" ? "var(--wa-accent)" : "var(--wa-panel)",
              border: "none",
              color: activeFilter === "unread" ? "var(--wa-bg)" : "var(--wa-text-secondary)",
              fontSize: "0.78rem",
              fontWeight: 600,
              cursor: "pointer",
              whiteSpace: "nowrap"
            }}
          >
            Unread {totalUnread > 0 ? `(${totalUnread})` : ""}
          </button>

          {/* Favourites */}
          <button
            onClick={() => setActiveFilter("favourites")}
            style={{
              padding: "0.35rem 0.85rem",
              borderRadius: 18,
              background: activeFilter === "favourites" ? "var(--wa-accent)" : "var(--wa-panel)",
              border: "none",
              color: activeFilter === "favourites" ? "var(--wa-bg)" : "var(--wa-text-secondary)",
              fontSize: "0.78rem",
              fontWeight: 600,
              cursor: "pointer",
              whiteSpace: "nowrap"
            }}
          >
            Favourites
          </button>

          {/* Groups */}
          <button
            onClick={() => setActiveFilter("groups")}
            style={{
              padding: "0.35rem 0.85rem",
              borderRadius: 18,
              background: activeFilter === "groups" ? "var(--wa-accent)" : "var(--wa-panel)",
              border: "none",
              color: activeFilter === "groups" ? "var(--wa-bg)" : "var(--wa-text-secondary)",
              fontSize: "0.78rem",
              fontWeight: 600,
              cursor: "pointer",
              whiteSpace: "nowrap"
            }}
          >
            Groups
          </button>
        </div>
      )}

      {/* ─── Main Contacts & Items List ──────────────────────────── */}
      <div style={{ flex: 1, overflowY: "auto" }}>

        {/* 1. CHATS & ARCHIVED TAB */}
        {(activeTab === "chats" || activeTab === "archived") && (
          <div>
            {activeTab === "archived" && (
              <div style={{ padding: "0.75rem 1rem", borderBottom: "1px solid var(--wa-border)", background: "rgba(0,0,0,0.15)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "0.85rem", color: "var(--wa-accent)", fontWeight: 600 }}>Archived Chats ({archivedChats.length})</span>
                <button
                  onClick={() => setActiveTab("chats")}
                  style={{ background: "none", border: "none", color: "var(--wa-text-secondary)", cursor: "pointer", fontSize: "0.75rem" }}
                >
                  Back to Chats
                </button>
              </div>
            )}

            {filteredUsers.length === 0 ? (
              <div style={{ textAlign: "center", color: "var(--wa-text-secondary)", fontSize: "0.85rem", padding: "3rem 1rem" }}>
                {activeTab === "archived" ? "No archived chats" : "No conversations found"}
              </div>
            ) : (
              filteredUsers.map((user) => {
                const isSelected = selectedUser?._id === user._id;
                const isOnline = onlineUsers.includes(user._id);
                const displayName = getDisplayName(user);
                const lastMsg = lastMessagesMap[user._id];
                const snippet = getLastMessageSnippet(lastMsg);
                const timeStr = formatLastMsgTime(lastMsg);
                const unreadCount = unreadCountsMap[user._id] || 0;

                return (
                  <div
                    key={user._id}
                    onClick={() => setSelectedUser(user)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "0.75rem 0.85rem",
                      cursor: "pointer",
                      background: isSelected ? "var(--wa-hover)" : "transparent",
                      borderBottom: "1px solid var(--wa-border)",
                      transition: "background 0.15s",
                      position: "relative"
                    }}
                    onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = "var(--wa-panel)"; }}
                    onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = "transparent"; }}
                  >
                    {/* User Avatar + Online Indicator */}
                    <div style={{ position: "relative", flexShrink: 0 }}>
                      <img
                        src={user.profilePic || "/avatar.png"}
                        alt={displayName}
                        style={{ width: 48, height: 48, borderRadius: "50%", objectFit: "cover" }}
                      />
                      {isOnline && (
                        <span
                          style={{
                            position: "absolute",
                            bottom: 2,
                            right: 2,
                            width: 12,
                            height: 12,
                            borderRadius: "50%",
                            background: "var(--wa-accent-light)",
                            border: "2px solid var(--wa-bg)"
                          }}
                        />
                      )}
                    </div>

                    {/* Contact Details */}
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <p style={{ fontWeight: unreadCount > 0 ? 700 : 600, fontSize: "0.92rem", color: "#e9edef", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {displayName}
                        </p>
                        <span style={{ fontSize: "0.72rem", color: unreadCount > 0 ? "#25d366" : isOnline ? "#00a884" : "#8696a0", fontWeight: unreadCount > 0 ? 700 : 400 }}>
                          {timeStr || (isOnline ? "Online" : "Offline")}
                        </span>
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 3 }}>
                        <p style={{ fontSize: "0.8rem", color: unreadCount > 0 ? "#e9edef" : "#8696a0", fontWeight: unreadCount > 0 ? 600 : 400, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1, paddingRight: 8 }}>
                          {snippet || user.email || "Tap to chat"}
                        </p>
                        {unreadCount > 0 && (
                          <span
                            style={{
                              background: "#25d366",
                              color: "#111b21",
                              fontSize: "0.72rem",
                              fontWeight: 800,
                              borderRadius: "50%",
                              padding: "1px 6px",
                              minWidth: 18,
                              height: 18,
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center"
                            }}
                          >
                            {unreadCount}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Archive / Unarchive Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleArchiveUser(user._id);
                      }}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#8696a0",
                        cursor: "pointer",
                        padding: 4,
                        display: "flex"
                      }}
                      title={archivedUserIds.has(user._id) ? "Unarchive chat" : "Archive chat"}
                    >
                      {archivedUserIds.has(user._id) ? <ArchiveRestore size={16} /> : <Archive size={16} />}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* 2. STATUS (STORIES) TAB */}
        {activeTab === "status" && (
          <div style={{ padding: "0.75rem 1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <span style={{ fontWeight: 700, fontSize: "1rem", color: "#00a884" }}>Statuses</span>
              <button
                onClick={() => setShowAddStatusModal(true)}
                style={{
                  background: "#00a884",
                  border: "none",
                  color: "#fff",
                  borderRadius: "50%",
                  width: 32,
                  height: 32,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
                title="Add Status"
              >
                <Plus size={20} />
              </button>
            </div>

            <div
              onClick={() => setShowAddStatusModal(true)}
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "0.6rem 0", cursor: "pointer", borderBottom: "1px solid #222d34" }}
            >
              <div style={{ position: "relative" }}>
                <img
                  src={authUser?.profilePic || "/avatar.png"}
                  alt="My Status"
                  style={{ width: 46, height: 46, borderRadius: "50%", objectFit: "cover" }}
                />
                <span
                  style={{
                    position: "absolute",
                    bottom: 0,
                    right: 0,
                    background: "#00a884",
                    color: "#fff",
                    borderRadius: "50%",
                    width: 18,
                    height: 18,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  <Plus size={12} />
                </span>
              </div>
              <div>
                <p style={{ fontWeight: 600, fontSize: "0.9rem", margin: 0, color: "#e9edef" }}>My Status</p>
                <p style={{ fontSize: "0.78rem", color: "#8696a0", margin: "2px 0 0" }}>Click to add status update</p>
              </div>
            </div>

            <p style={{ fontSize: "0.78rem", color: "#00a884", fontWeight: 700, textTransform: "uppercase", letterSpacing: "1px", margin: "1.25rem 0 0.5rem" }}>
              Recent Updates
            </p>

            {statuses.map((st) => (
              <div
                key={st.id}
                onClick={() => setActiveStory(st)}
                style={{ display: "flex", alignItems: "center", gap: 12, padding: "0.6rem 0", cursor: "pointer" }}
              >
                <div style={{ padding: 2, borderRadius: "50%", border: "2px solid #00a884" }}>
                  <img
                    src={st.userPic}
                    alt={st.userName}
                    style={{ width: 44, height: 44, borderRadius: "50%", objectFit: "cover" }}
                  />
                </div>
                <div>
                  <p style={{ fontWeight: 600, fontSize: "0.9rem", margin: 0, color: "#e9edef" }}>{st.userName}</p>
                  <p style={{ fontSize: "0.78rem", color: "#8696a0", margin: "2px 0 0" }}>{st.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 3. CALLS LOG TAB */}
        {activeTab === "calls" && (
          <div style={{ padding: "0.75rem 1rem" }}>
            <span style={{ fontWeight: 700, fontSize: "1rem", color: "#00a884", display: "block", marginBottom: "1rem" }}>
              Recent Calls
            </span>

            {callHistory.length === 0 ? (
              <p style={{ fontSize: "0.85rem", color: "#8696a0", textAlign: "center", paddingTop: "2rem" }}>
                No recent calls
              </p>
            ) : (
              callHistory.map((call) => {
                const isCaller = call.callerId?._id === authUser?._id || call.callerId === authUser?._id;
                const otherUserObj = isCaller ? call.receiverId : call.callerId;
                const displayName = typeof otherUserObj === "object" ? getDisplayName(otherUserObj) : "User";
                const profilePic = typeof otherUserObj === "object" ? otherUserObj.profilePic : "/avatar.png";

                const isMissed = call.status === "missed" || call.status === "rejected";
                const formattedDate = call.startedAt
                  ? new Date(call.startedAt).toLocaleString([], { dateStyle: "short", timeStyle: "short" })
                  : "Recently";

                const formatSecs = (s) => {
                  const m = Math.floor(s / 60);
                  const sec = s % 60;
                  return `${m}:${sec.toString().padStart(2, "0")}`;
                };

                return (
                  <div
                    key={call._id || call.callId}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "0.65rem 0",
                      borderBottom: "1px solid #222d34"
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <img
                        src={profilePic || "/avatar.png"}
                        alt={displayName}
                        style={{ width: 42, height: 42, borderRadius: "50%", objectFit: "cover" }}
                      />
                      <div>
                        <p style={{ fontWeight: 600, fontSize: "0.9rem", margin: 0, color: "#e9edef" }}>
                          {displayName}
                        </p>
                        <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
                          {isCaller ? (
                            <ArrowUpRight size={14} style={{ color: "#00a884" }} />
                          ) : (
                            <ArrowDownLeft size={14} style={{ color: isMissed ? "#f15c6d" : "#00a884" }} />
                          )}
                          <span style={{ fontSize: "0.75rem", color: isMissed && !isCaller ? "#f15c6d" : "#8696a0" }}>
                            {call.status === "answered"
                              ? `Connected (${formatSecs(call.duration)})`
                              : call.status === "rejected"
                                ? "Call declined"
                                : call.status === "missed"
                                  ? "Missed call"
                                  : "Cancelled"}
                            {" · "}{formattedDate}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 10 }}>
                      <button
                        onClick={() => typeof otherUserObj === "object" && initiateCall(otherUserObj, "voice")}
                        style={{ background: "none", border: "none", color: "#00a884", cursor: "pointer" }}
                        title="Voice Call"
                      >
                        <Phone size={18} />
                      </button>
                      <button
                        onClick={() => typeof otherUserObj === "object" && initiateCall(otherUserObj, "video")}
                        style={{ background: "none", border: "none", color: "#00a884", cursor: "pointer" }}
                        title="Video Call"
                      >
                        <Video size={18} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Story Viewer Modal */}
      {activeStory && (
        <StatusViewer
          status={activeStory}
          onClose={() => setActiveStory(null)}
          onNext={() => setActiveStory(null)}
          onPrev={() => setActiveStory(null)}
        />
      )}

      {/* Add Status Modal */}
      {showAddStatusModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
          <div style={{ background: "#202c33", borderRadius: 16, width: "100%", maxWidth: 360, padding: "1.5rem", border: "1px solid #222d34" }}>
            <h3 style={{ fontSize: "1rem", fontWeight: 700, margin: "0 0 1rem", color: "#00a884" }}>Add Status Update</h3>
            <form onSubmit={handleCreateStatus}>
              <textarea
                placeholder="What's on your mind?"
                value={newStatusCaption}
                onChange={(e) => setNewStatusCaption(e.target.value)}
                rows={3}
                style={{ width: "100%", background: "#111b21", border: "1px solid #222d34", borderRadius: 10, padding: "0.75rem", color: "#e9edef", outline: "none", resize: "none" }}
              />
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: "1rem" }}>
                <button
                  type="button"
                  onClick={() => setShowAddStatusModal(false)}
                  style={{ padding: "0.4rem 1rem", background: "transparent", border: "1px solid #8696a0", color: "#8696a0", borderRadius: 20, cursor: "pointer" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: "0.4rem 1.2rem", background: "#00a884", border: "none", color: "#fff", borderRadius: 20, fontWeight: 600, cursor: "pointer" }}
                >
                  Post Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
