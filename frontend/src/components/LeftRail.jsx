import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { Link } from "react-router-dom";
import {
  MessageSquare,
  Phone,
  CircleDashed,
  Users,
  Settings,
  Archive,
  LogOut
} from "lucide-react";

const LeftRail = () => {
  const { activeTab, setActiveTab, archivedUserIds, unreadCountsMap } = useChatStore();
  const { authUser, logout } = useAuthStore();

  const totalUnread = Object.values(unreadCountsMap || {}).reduce((a, b) => a + (b || 0), 0);

  return (
    <aside
      style={{
        width: 60,
        height: "100%",
        background: "var(--wa-rail)",
        borderRight: "1px solid var(--wa-border)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0.75rem 0",
        flexShrink: 0,
        zIndex: 30,
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
      }}
    >
      {/* Top Main Navigation Icons */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.1rem" }}>

        {/* Chats Tab */}
        <button
          onClick={() => setActiveTab("chats")}
          style={{
            width: 42,
            height: 42,
            borderRadius: 12,
            background: activeTab === "chats" ? "var(--wa-panel)" : "transparent",
            border: "none",
            color: activeTab === "chats" ? "var(--wa-accent)" : "var(--wa-text-secondary)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            transition: "background 0.2s, color 0.2s"
          }}
          title="Chats"
        >
          <MessageSquare size={20} />
          {totalUnread > 0 && (
            <span
              style={{
                position: "absolute",
                top: 2,
                right: 2,
                background: "var(--wa-accent-light)",
                color: "var(--wa-bg)",
                fontSize: "0.62rem",
                fontWeight: 800,
                borderRadius: "50%",
                padding: "1px 4px",
                minWidth: 14,
                textAlign: "center"
              }}
            >
              {totalUnread}
            </span>
          )}
        </button>

        {/* Calls Log Tab */}
        <button
          onClick={() => setActiveTab("calls")}
          style={{
            width: 42,
            height: 42,
            borderRadius: 12,
            background: activeTab === "calls" ? "var(--wa-panel)" : "transparent",
            border: "none",
            color: activeTab === "calls" ? "var(--wa-accent)" : "var(--wa-text-secondary)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            transition: "background 0.2s, color 0.2s"
          }}
          title="Calls"
        >
          <Phone size={20} />
        </button>

        {/* Status (Stories) Tab */}
        <button
          onClick={() => setActiveTab("status")}
          style={{
            width: 42,
            height: 42,
            borderRadius: 12,
            background: activeTab === "status" ? "var(--wa-panel)" : "transparent",
            border: "none",
            color: activeTab === "status" ? "var(--wa-accent)" : "var(--wa-text-secondary)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            transition: "background 0.2s, color 0.2s"
          }}
          title="Status"
        >
          <CircleDashed size={20} />
          <span
            style={{
              position: "absolute",
              top: 4,
              right: 4,
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: "var(--wa-accent)"
            }}
          />
        </button>

        {/* Archived Tab */}
        <button
          onClick={() => setActiveTab("archived")}
          style={{
            width: 42,
            height: 42,
            borderRadius: 12,
            background: activeTab === "archived" ? "var(--wa-panel)" : "transparent",
            border: "none",
            color: activeTab === "archived" ? "var(--wa-accent)" : "var(--wa-text-secondary)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            transition: "background 0.2s, color 0.2s"
          }}
          title="Archived"
        >
          <Archive size={20} />
          {archivedUserIds.size > 0 && (
            <span
              style={{
                position: "absolute",
                top: 2,
                right: 2,
                background: "var(--wa-accent)",
                color: "var(--wa-bg)",
                fontSize: "0.62rem",
                fontWeight: 800,
                borderRadius: "50%",
                padding: "1px 4px",
                minWidth: 14,
                textAlign: "center"
              }}
            >
              {archivedUserIds.size}
            </span>
          )}
        </button>

        {/* Communities Icon */}
        <button
          onClick={() => setActiveTab("chats")}
          style={{
            width: 42,
            height: 42,
            borderRadius: 12,
            background: "transparent",
            border: "none",
            color: "var(--wa-text-secondary)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
          title="Communities"
        >
          <Users size={20} />
        </button>
      </div>

      {/* Bottom Settings & User Profile Avatar */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
        <Link
          to="/settings"
          style={{
            width: 42,
            height: 42,
            borderRadius: 12,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--wa-text-secondary)",
            textDecoration: "none"
          }}
          title="Settings"
        >
          <Settings size={20} />
        </Link>

        {/* Profile Avatar with link to /profile */}
        <Link to="/profile" title="My Profile">
          <img
            src={authUser?.profilePic || "/avatar.png"}
            alt={authUser?.fullName || "Profile"}
            style={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              objectFit: "cover",
              border: "1px solid var(--wa-accent)"
            }}
          />
        </Link>

        {/* Logout Button */}
        <button
          onClick={logout}
          style={{
            background: "none",
            border: "none",
            color: "var(--wa-danger)",
            cursor: "pointer",
            padding: 4,
            display: "flex"
          }}
          title="Logout"
        >
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  );
};

export default LeftRail;
