import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { Camera, Mail, User, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ProfilePage = () => {
  const { authUser, isUpdatingProfile, updateProfile } = useAuthStore();
  const [selectedImg, setSelectedImg] = useState(null);
  const navigate = useNavigate();

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      setSelectedImg(reader.result);
      await updateProfile({ profilePic: reader.result });
    };
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#111b21",
        color: "#e9edef",
        display: "flex",
        flexDirection: "column",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
      }}
    >
      {/* ─── WhatsApp-style Top Header Bar ─────────────────────── */}
      <div
        style={{
          background: "#202c33",
          borderBottom: "1px solid #222d34",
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
            color: "#00a884",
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
        <h1 style={{ fontSize: "1.1rem", fontWeight: 700, margin: 0, color: "#e9edef" }}>
          Profile
        </h1>
      </div>

      {/* ─── Profile Content ─────────────────────────────────────── */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "2rem 1.5rem",
          flex: 1
        }}
      >
        {/* Avatar Section with WhatsApp green banner */}
        <div
          style={{
            width: "100%",
            maxWidth: 520,
            background: "#202c33",
            borderRadius: 16,
            overflow: "hidden",
            border: "1px solid #222d34",
            boxShadow: "0 8px 24px rgba(0,0,0,0.4)"
          }}
        >
          {/* Green Banner */}
          <div style={{ height: 120, background: "#00a884", position: "relative" }} />

          {/* Avatar overlapping the banner */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: -60, paddingBottom: "2rem" }}>
            <div style={{ position: "relative" }}>
              <img
                src={selectedImg || authUser?.profilePic || "/avatar.png"}
                alt="Profile"
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "4px solid #202c33",
                  boxShadow: "0 4px 16px rgba(0,0,0,0.5)"
                }}
              />
              <label
                htmlFor="profile-upload"
                style={{
                  position: "absolute",
                  bottom: 4,
                  right: 4,
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  background: "#00a884",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.4)"
                }}
                title="Change Profile Photo"
              >
                <Camera size={18} />
                <input
                  id="profile-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={isUpdatingProfile}
                  style={{ display: "none" }}
                />
              </label>
            </div>

            <h2 style={{ fontSize: "1.4rem", fontWeight: 700, margin: "0.75rem 0 0.25rem", color: "#e9edef" }}>
              {authUser?.fullName || "User"}
            </h2>
            <p style={{ fontSize: "0.85rem", color: "#00a884", margin: 0, fontWeight: 600 }}>
              Online
            </p>
            <span style={{ fontSize: "0.78rem", color: "#8696a0", marginTop: 4 }}>
              {isUpdatingProfile ? "Updating photo..." : "Tap camera icon to update photo"}
            </span>
          </div>

          {/* Info Rows */}
          <div style={{ borderTop: "1px solid #222d34" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "1rem 1.5rem",
                borderBottom: "1px solid #222d34"
              }}
            >
              <User size={20} style={{ color: "#00a884", flexShrink: 0 }} />
              <div>
                <span style={{ fontSize: "0.72rem", color: "#8696a0", textTransform: "uppercase", letterSpacing: "0.5px", display: "block" }}>
                  Your Name
                </span>
                <span style={{ fontSize: "0.95rem", fontWeight: 600, color: "#e9edef" }}>
                  {authUser?.fullName || "User"}
                </span>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "1rem 1.5rem",
                borderBottom: "1px solid #222d34"
              }}
            >
              <Mail size={20} style={{ color: "#00a884", flexShrink: 0 }} />
              <div>
                <span style={{ fontSize: "0.72rem", color: "#8696a0", textTransform: "uppercase", letterSpacing: "0.5px", display: "block" }}>
                  Email Address
                </span>
                <span style={{ fontSize: "0.95rem", fontWeight: 600, color: "#e9edef" }}>
                  {authUser?.email || "N/A"}
                </span>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "1rem 1.5rem"
              }}
            >
              <div style={{ width: 20, height: 20, borderRadius: "50%", background: "#25d366", flexShrink: 0 }} />
              <div>
                <span style={{ fontSize: "0.72rem", color: "#8696a0", textTransform: "uppercase", letterSpacing: "0.5px", display: "block" }}>
                  Member Since
                </span>
                <span style={{ fontSize: "0.95rem", fontWeight: 600, color: "#e9edef" }}>
                  {authUser?.createdAt ? new Date(authUser.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "Active"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
