import React from "react";
import LeftRail from "../components/LeftRail.jsx";
import Sidebar from "../components/Sidebar.jsx";
import { useChatStore } from "../store/useChatStore";
import NoChatSelected from "../components/NoChatSelected.jsx";
import ChatContainer from "../components/ChatContainer.jsx";
import CallModal from "../components/CallModal.jsx";

const HomePage = () => {
  const { selectedUser } = useChatStore();

  return (
    <div
      style={{
        height: "100vh",
        width: "100vw",
        display: "flex",
        background: "var(--wa-bg)",
        overflow: "hidden",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
      }}
    >
      {/* 1. Far Left Vertical Icon Navigation Rail */}
      <LeftRail />

      {/* 2. WhatsApp Contacts / Sidebar Panel */}
      <div
        style={{
          width: 360,
          minWidth: 300,
          height: "100%",
          flexShrink: 0,
          borderRight: "1px solid var(--wa-border)"
        }}
      >
        <Sidebar />
      </div>

      {/* 3. WhatsApp Main Chat Container Column */}
      <div style={{ flex: 1, height: "100%", display: "flex", flexDirection: "column", minHeight: 0, position: "relative", overflow: "hidden" }}>
        {selectedUser ? <ChatContainer /> : <NoChatSelected />}
      </div>

      {/* 4. Active Voice & Video Call Screen Overlay */}
      <CallModal />
    </div>
  );
};

export default HomePage;
