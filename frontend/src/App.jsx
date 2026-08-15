import Navbar from "./components/Navbar.jsx";
import HomePage from "./pages/HomePage.jsx";
import SignUpPage from "./pages/SignUpPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import SettingsPage from "./pages/SettingsPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import IncomingCallModal from "./components/IncomingCallModal.jsx";
import { Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { useAuthStore } from "./store/useAuthStore.js";
import { useCallStore } from "./store/useCallStore.js";
import { Toaster } from "react-hot-toast";
import { useThemeStore } from "./store/useThemeStore.js";

const App = () => {
  const { authUser, checkAuth, isCheckingAuth } = useAuthStore();
  const { subscribeToCallSocket, unsubscribeFromCallSocket } = useCallStore();
  const { theme } = useThemeStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (theme) {
      document.documentElement.setAttribute("data-theme", theme);
    }
  }, [theme]);

  // Subscribe to Global Call Socket Events when user is authenticated
  useEffect(() => {
    if (authUser) {
      subscribeToCallSocket();
    }
    return () => unsubscribeFromCallSocket();
  }, [authUser, subscribeToCallSocket, unsubscribeFromCallSocket]);

  if (isCheckingAuth && !authUser) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh", background: "#111b21", gap: 16 }}>
        <div style={{ width: 48, height: 48, border: "3px solid rgba(0,168,132,0.25)", borderTopColor: "#00a884", borderRadius: "50%", animation: "spin .7s linear infinite" }} />
        <span style={{ color: "#8696a0", fontSize: "0.85rem", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}>Loading WhatsApp…</span>
        <style>{"@keyframes spin{to{transform:rotate(360deg)}}"}</style>
      </div>
    );
  }

  return (
    <div data-theme={theme}>
      <Navbar />
      <Routes>
        <Route path="/" element={authUser ? <HomePage /> : <Navigate to="/login" />} />
        <Route path="/signup" element={!authUser ? <SignUpPage /> : <Navigate to="/" />} />
        <Route path="/login" element={!authUser ? <LoginPage /> : <Navigate to="/" />} />
        <Route path="/settings" element={authUser ? <SettingsPage /> : <Navigate to="/login" />} />
        <Route path="/profile" element={authUser ? <ProfilePage /> : <Navigate to="/login" />} />
      </Routes>
      <IncomingCallModal />
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "#202c33",
            color: "#e9edef",
            border: "1px solid #222d34",
            fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            fontSize: "0.88rem"
          }
        }}
      />
    </div>
  );
};

export default App;