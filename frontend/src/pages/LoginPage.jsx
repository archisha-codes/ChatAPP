import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { Mail, Lock, Eye, EyeOff, MessageSquare } from "lucide-react";
import toast from "react-hot-toast";

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const { login, isLoggingIn } = useAuthStore();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.email.trim()) return toast.error("Email is required");
    if (!formData.password) return toast.error("Password is required");
    login(formData);
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#111b21",
        color: "#e9edef",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
      }}
    >
      {/* ─── Green Top Banner ──────────────────────────────── */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: 200,
          background: "#00a884",
          zIndex: 0
        }}
      />

      {/* ─── Login Card ────────────────────────────────────── */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          maxWidth: 400,
          background: "#202c33",
          borderRadius: 16,
          overflow: "hidden",
          boxShadow: "0 16px 48px rgba(0, 0, 0, 0.55)",
          border: "1px solid #222d34"
        }}
      >
        {/* Card Header */}
        <div style={{ textAlign: "center", padding: "2rem 2rem 1.5rem" }}>
          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: "50%",
              background: "#00a884",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "1rem",
              boxShadow: "0 4px 16px rgba(0, 168, 132, 0.4)"
            }}
          >
            <MessageSquare size={30} color="#fff" />
          </div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, margin: "0 0 0.25rem", color: "#e9edef" }}>
            Log in to WhatsApp
          </h1>
          <p style={{ color: "#8696a0", fontSize: "0.85rem", margin: 0 }}>
            Access your chats and messages
          </p>
        </div>

        {/* Form */}
        <div style={{ padding: "0 2rem 2rem" }}>
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
            {/* Email */}
            <div>
              <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: "#8696a0", marginBottom: "0.4rem", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                Email Address
              </label>
              <div style={{ position: "relative" }}>
                <Mail size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#00a884", pointerEvents: "none" }} />
                <input
                  type="email"
                  id="login-email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  style={{
                    width: "100%",
                    background: "#111b21",
                    border: "1px solid #222d34",
                    borderRadius: 10,
                    padding: "0.8rem 1rem 0.8rem 2.8rem",
                    color: "#e9edef",
                    fontSize: "0.9rem",
                    outline: "none",
                    transition: "border-color 0.2s"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#00a884"}
                  onBlur={(e) => e.target.style.borderColor = "#222d34"}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: "#8696a0", marginBottom: "0.4rem", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                Password
              </label>
              <div style={{ position: "relative" }}>
                <Lock size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#00a884", pointerEvents: "none" }} />
                <input
                  type={showPassword ? "text" : "password"}
                  id="login-password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  style={{
                    width: "100%",
                    background: "#111b21",
                    border: "1px solid #222d34",
                    borderRadius: 10,
                    padding: "0.8rem 3rem 0.8rem 2.8rem",
                    color: "#e9edef",
                    fontSize: "0.9rem",
                    outline: "none",
                    transition: "border-color 0.2s"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#00a884"}
                  onBlur={(e) => e.target.style.borderColor = "#222d34"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#8696a0", cursor: "pointer", padding: 4 }}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              id="login-submit"
              disabled={isLoggingIn}
              style={{
                width: "100%",
                background: isLoggingIn ? "#008069" : "#00a884",
                border: "none",
                color: "#fff",
                borderRadius: 10,
                padding: "0.85rem",
                fontWeight: 700,
                fontSize: "0.95rem",
                cursor: isLoggingIn ? "not-allowed" : "pointer",
                marginTop: "0.35rem",
                boxShadow: "0 4px 14px rgba(0, 168, 132, 0.35)",
                transition: "background 0.2s, transform 0.15s"
              }}
              onMouseEnter={(e) => { if (!isLoggingIn) e.currentTarget.style.background = "#008069"; }}
              onMouseLeave={(e) => { if (!isLoggingIn) e.currentTarget.style.background = "#00a884"; }}
            >
              {isLoggingIn ? "Logging in…" : "Log In"}
            </button>
          </form>

          {/* Switch to Sign Up */}
          <div
            style={{
              marginTop: "1.5rem",
              padding: "1rem",
              borderTop: "1px solid #222d34",
              textAlign: "center"
            }}
          >
            <p style={{ fontSize: "0.88rem", color: "#8696a0", margin: 0 }}>
              Don't have an account?{" "}
              <Link
                to="/signup"
                style={{
                  color: "#00a884",
                  fontWeight: 700,
                  textDecoration: "none",
                  fontSize: "0.88rem"
                }}
              >
                Create Account →
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* End-to-end encrypted notice */}
      <p style={{ marginTop: "2rem", fontSize: "0.78rem", color: "#8696a0", textAlign: "center", position: "relative", zIndex: 1 }}>
        🔒 Your messages are end-to-end encrypted
      </p>
    </main>
  );
};

export default LoginPage;
