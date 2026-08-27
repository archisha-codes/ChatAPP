import { THEMES } from "../constants";
import { useThemeStore, WALLPAPERS } from "../store/useThemeStore";
import { Palette, Check, ArrowLeft, Image as ImageIcon, Upload, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useRef } from "react";
import toast from "react-hot-toast";

const SettingsPage = () => {
  const {
    theme,
    setTheme,
    wallpaper,
    setWallpaper,
    customWallpaperUrl,
    setCustomWallpaperUrl,
    removeCustomWallpaper
  } = useThemeStore();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [customInput, setCustomInput] = useState(customWallpaperUrl || "");

  // Handle local image file upload
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const resultUrl = reader.result;
      setCustomInput(resultUrl);
      setCustomWallpaperUrl(resultUrl);
      toast.success("Custom image wallpaper applied!");
    };
    reader.readAsDataURL(file);
  };

  const handleApplyUrl = () => {
    if (!customInput || !customInput.trim()) {
      toast.error("Please enter a valid image URL or upload an image file");
      return;
    }
    setCustomWallpaperUrl(customInput.trim());
    toast.success("Custom wallpaper applied!");
  };

  const handleRemoveCustom = () => {
    removeCustomWallpaper();
    setCustomInput("");
    toast.success("Reset wallpaper to default!");
  };

  return (
    <div
      style={{
        height: "100vh",
        maxHeight: "100vh",
        width: "100vw",
        background: "var(--wa-bg)",
        color: "var(--wa-text-primary)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
      }}
    >
      {/* ─── WhatsApp-style Header ─────────────────────────────────── */}
      <div
        style={{
          background: "var(--wa-panel)",
          borderBottom: "1px solid var(--wa-border)",
          padding: "0.75rem 1.25rem",
          display: "flex",
          alignItems: "center",
          gap: 16,
          flexShrink: 0,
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

      {/* ─── Settings Content (Scrollable Container) ──────────────── */}
      <div style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: "1.5rem" }}>

        {/* 1. Global Themes Section */}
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
                Select a preset wallpaper pattern or set your own custom photo
              </p>
            </div>
          </div>

          {/* Preset Wallpapers Grid */}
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
                    height: 85,
                    borderRadius: 12,
                    border: isSelected ? "2px solid var(--wa-accent)" : "1px solid var(--wa-border)",
                    background: wp.style?.background || "var(--wa-bg)",
                    backgroundImage: wp.style?.backgroundImage || "none",
                    backgroundSize: wp.style?.backgroundSize || "auto",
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
                  <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "#ffffff", textShadow: "0 1px 4px rgba(0,0,0,0.9)" }}>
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

          {/* Custom Wallpaper Section */}
          <div style={{ padding: "0 1.5rem 1.5rem", borderTop: "1px solid var(--wa-border)", paddingTop: "1.25rem" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
              <span style={{ fontSize: "0.88rem", fontWeight: 700, color: "var(--wa-text-primary)" }}>
                Custom Photo Wallpaper
              </span>
              {wallpaper === "custom" && (
                <span style={{ fontSize: "0.78rem", background: "rgba(0,168,132,0.2)", color: "var(--wa-accent)", padding: "0.2rem 0.6rem", borderRadius: 12, fontWeight: 700 }}>
                  Active Custom Wallpaper
                </span>
              )}
            </div>

            {/* Live Thumbnail Preview if custom wallpaper is set */}
            {customWallpaperUrl && (
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: "1rem", background: "rgba(0,0,0,0.15)", padding: "0.75rem", borderRadius: 12, border: "1px solid var(--wa-border)" }}>
                <img
                  src={customWallpaperUrl}
                  alt="Custom preview"
                  style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 8, border: "1px solid var(--wa-accent)" }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: "0.82rem", fontWeight: 600, margin: 0, color: "var(--wa-text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    Custom Wallpaper Active
                  </p>
                  <p style={{ fontSize: "0.75rem", color: "var(--wa-text-secondary)", margin: "3px 0 0" }}>
                    Appears in all chat rooms behind messages
                  </p>
                </div>
                <button
                  onClick={handleRemoveCustom}
                  style={{
                    background: "rgba(241, 92, 109, 0.15)",
                    color: "#f15c6d",
                    border: "none",
                    borderRadius: 8,
                    padding: "0.5rem 0.75rem",
                    cursor: "pointer",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    gap: 6
                  }}
                >
                  <Trash2 size={14} /> Remove
                </button>
              </div>
            )}

            {/* Hidden File Input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleImageUpload}
            />

            {/* Upload File & Image URL Form */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <button
                onClick={() => fileInputRef.current?.click()}
                style={{
                  padding: "0.55rem 1rem",
                  background: "var(--wa-hover)",
                  border: "1px solid var(--wa-border)",
                  borderRadius: 8,
                  color: "var(--wa-text-primary)",
                  fontWeight: 600,
                  fontSize: "0.82rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 6
                }}
              >
                <Upload size={16} style={{ color: "var(--wa-accent)" }} />
                Upload Image File
              </button>

              <div style={{ flex: 1, minWidth: 200, display: "flex", gap: 8 }}>
                <input
                  type="text"
                  placeholder="Or paste Image URL (https://...)"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  style={{
                    flex: 1,
                    background: "var(--wa-bg)",
                    border: "1px solid var(--wa-border)",
                    borderRadius: 8,
                    padding: "0.55rem 0.85rem",
                    color: "var(--wa-text-primary)",
                    fontSize: "0.82rem",
                    outline: "none"
                  }}
                />
                <button
                  onClick={handleApplyUrl}
                  style={{
                    padding: "0.55rem 1rem",
                    background: "var(--wa-accent)",
                    border: "none",
                    borderRadius: 8,
                    color: "var(--wa-bg)",
                    fontWeight: 700,
                    fontSize: "0.82rem",
                    cursor: "pointer"
                  }}
                >
                  Apply
                </button>
              </div>
            </div>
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
