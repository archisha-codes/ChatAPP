import { THEMES } from "../constants";
import { useThemeStore, WALLPAPERS } from "../store/useThemeStore";
import { Palette, Check, ArrowLeft, Image as ImageIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";

const SettingsPage = () => {
  const { theme, setTheme, wallpaper, setWallpaper } = useThemeStore();
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--wa-bg)",
        color: "var(--wa-text-primary)",
        display: "flex",
        flexDirection: "column",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
      }}
    >
      {/* ─── WhatsApp-style Sticky Header ───────────────────────── */}
      <div
        style={{
          background: "var(--wa-panel)",
          borderBottom: "1px solid var(--wa-border)",
          padding: "0.75rem 1.25rem",
          display: "flex",
          alignItems: "center",
          gap: 16,
          position: "sticky",
          top: 0,
          zIndex: 50
        }}
      >
        <button
          onClick={() => navigate(-1)}
          style={{
            background: "none",
            border: "none",
            color: "var(--wa-accent)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "0.3rem 0.5rem",
            borderRadius: 8,
            fontSize: "0.88rem",
            fontWeight: 600
          }}
        >
          <ArrowLeft size={20} />
          <span>Back</span>
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Palette size={20} style={{ color: "var(--wa-accent)" }} />
          <h1 style={{ fontSize: "1.1rem", fontWeight: 700, margin: 0, color: "var(--wa-text-primary)" }}>
            Settings & Themes
          </h1>
        </div>
      </div>

      {/* ─── Settings Content ────────────────────────────────────── */}
      <div style={{ padding: "1.5rem", flex: 1, overflowY: "auto" }}>

        {/* 1. Theme Section */}
        <div
          style={{
            background: "var(--wa-panel)",
            borderRadius: 16,
            border: "1px solid var(--wa-border)",
            overflow: "hidden",
            maxWidth: 680,
            margin: "0 auto 1.5rem"
          }}
        >
          <div style={{ padding: "1rem 1.5rem", borderBottom: "1px solid var(--wa-border)" }}>
            <p style={{ fontSize: "0.72rem", color: "var(--wa-accent)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "1px", margin: 0 }}>
              Chat Theme Appearance
            </p>
            <p style={{ fontSize: "0.82rem", color: "var(--wa-text-secondary)", margin: "4px 0 0" }}>
              Choose your preferred global color theme
            </p>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0.85rem 1.5rem",
              borderBottom: "1px solid var(--wa-border)",
              background: "rgba(0,0,0,0.15)"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: "var(--wa-accent)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Check size={16} color="#fff" />
              </div>
              <div>
                <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "var(--wa-text-primary)" }}>Active Theme</span>
                <span style={{ fontSize: "0.78rem", color: "var(--wa-text-secondary)", display: "block" }}>{theme}</span>
              </div>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))",
              gap: "0.65rem",
              padding: "1.25rem 1.5rem"
            }}
          >
            {THEMES.map((t) => {
              const isSelected = theme === t;
              return (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  style={{
                    padding: "0.75rem 0.5rem",
                    borderRadius: 10,
                    border: isSelected ? "2px solid var(--wa-accent)" : "1px solid var(--wa-border)",
                    background: isSelected ? "rgba(0, 168, 132, 0.15)" : "var(--wa-bg)",
                    color: isSelected ? "var(--wa-accent)" : "var(--wa-text-secondary)",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    transition: "all 0.2s"
                  }}
                >
                  {isSelected && <Check size={14} />}
                  {t}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Wallpaper Section */}
        <div
          style={{
            background: "var(--wa-panel)",
            borderRadius: 16,
            border: "1px solid var(--wa-border)",
            overflow: "hidden",
            maxWidth: 680,
            margin: "0 auto 1.5rem"
          }}
        >
          <div style={{ padding: "1rem 1.5rem", borderBottom: "1px solid var(--wa-border)", display: "flex", alignItems: "center", gap: 10 }}>
            <ImageIcon size={18} style={{ color: "var(--wa-accent)" }} />
            <div>
              <p style={{ fontSize: "0.72rem", color: "var(--wa-accent)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "1px", margin: 0 }}>
                Chat Wallpaper Background
              </p>
              <p style={{ fontSize: "0.82rem", color: "var(--wa-text-secondary)", margin: "4px 0 0" }}>
                Select a custom wallpaper pattern or background color for conversation rooms
              </p>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
              gap: "0.75rem",
              padding: "1.25rem 1.5rem"
            }}
          >
            {WALLPAPERS.map((wp) => {
              const isSelected = wallpaper === wp.id;
              return (
                <button
                  key={wp.id}
                  onClick={() => setWallpaper(wp.id)}
                  style={{
                    height: 80,
                    borderRadius: 12,
                    border: isSelected ? "2px solid var(--wa-accent)" : "1px solid var(--wa-border)",
                    background: wp.style?.background || "var(--wa-bg)",
                    backgroundImage: wp.style?.backgroundImage || "none",
                    cursor: "pointer",
                    position: "relative",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "0.5rem",
                    boxShadow: isSelected ? "0 0 12px rgba(0, 168, 132, 0.4)" : "none",
                    transition: "transform 0.2s"
                  }}
                >
                  <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "#ffffff", textShadow: "0 1px 3px rgba(0,0,0,0.8)" }}>
                    {wp.name}
                  </span>
                  {isSelected && (
                    <div style={{ position: "absolute", top: 6, right: 6, width: 20, height: 20, borderRadius: "50%", background: "var(--wa-accent)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Check size={12} color="#fff" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. About Section */}
        <div
          style={{
            background: "var(--wa-panel)",
            borderRadius: 16,
            border: "1px solid var(--wa-border)",
            overflow: "hidden",
            maxWidth: 680,
            margin: "0 auto"
          }}
        >
          <div style={{ padding: "1rem 1.5rem", borderBottom: "1px solid var(--wa-border)" }}>
            <p style={{ fontSize: "0.72rem", color: "var(--wa-accent)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "1px", margin: 0 }}>
              About
            </p>
          </div>
          <div style={{ padding: "0.85rem 1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "0.9rem", color: "var(--wa-text-primary)" }}>WhatsApp Web Clone</span>
            <span style={{ fontSize: "0.82rem", color: "var(--wa-text-secondary)" }}>v1.0.0</span>
          </div>
          <div style={{ padding: "0.85rem 1.5rem", borderTop: "1px solid var(--wa-border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "0.9rem", color: "var(--wa-text-primary)" }}>End-to-end encrypted</span>
            <span style={{ fontSize: "0.82rem", color: "var(--wa-accent)" }}>🔒 Active</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
