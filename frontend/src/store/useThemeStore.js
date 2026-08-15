import { create } from "zustand";

export const WALLPAPERS = [
  { id: "default", name: "Default Dark", style: { background: "#0b141a" } },
  { id: "doodle", name: "WhatsApp Doodle", style: { background: "#0b141a" } },
  { id: "solid-dark", name: "Solid Dark", style: { background: "#111b21" } },
  { id: "emerald", name: "Emerald Teal", style: { background: "#002b20" } },
  { id: "midnight", name: "Midnight Blue", style: { background: "#0f172a" } },
  { id: "sunset", name: "Sunset Orange", style: { background: "#2d1200" } }
];

export const useThemeStore = create((set) => ({
  theme: localStorage.getItem("chat-theme") || "coffee",
  wallpaper: localStorage.getItem("chat-wallpaper") || "doodle",
  setTheme: (theme) => {
    localStorage.setItem("chat-theme", theme);
    set({ theme });
  },
  setWallpaper: (wallpaper) => {
    localStorage.setItem("chat-wallpaper", wallpaper);
    set({ wallpaper });
  }
}));