import { create } from "zustand";

const DOODLE_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Cpath d='M10 10h1v1h-1zm20 20h1v1h-1zm40 10h1v1h-1zm-10-20h1v1h-1zM30 50h1v1h-1zm30 15h1v1h-1zm-40-5c0-1.1.9-2 2-2h6c1.1 0 2 .9 2 2v4c0 1.1-.9 2-2 2h-6c-1.1 0-2-.9-2-2v-4zm38 35c0-1.1.9-2 2-2h6c1.1 0 2 .9 2 2v4c0 1.1-.9 2-2 2h-6c-1.1 0-2-.9-2-2v-4zm-30-21c0-2.8-2.2-5-5-5s-5 2.2-5 5c0 1.3.5 2.5 1.3 3.4l-1.3 2.6 2.6-1.3c.9.8 2.1 1.3 3.4 1.3 2.8 0 5-2.2 5-5zm40 10c0-2.8-2.2-5-5-5s-5 2.2-5 5c0 1.3.5 2.5 1.3 3.4l-1.3 2.6 2.6-1.3c.9.8 2.1 1.3 3.4 1.3 2.8 0 5-2.2 5-5z' fill='%238696a0' fill-opacity='0.12'/%3E%3C/svg%3E")`;

const DOODLE_LIGHT_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Cpath d='M10 10h1v1h-1zm20 20h1v1h-1zm40 10h1v1h-1zm-10-20h1v1h-1zM30 50h1v1h-1zm30 15h1v1h-1zm-40-5c0-1.1.9-2 2-2h6c1.1 0 2 .9 2 2v4c0 1.1-.9 2-2 2h-6c-1.1 0-2-.9-2-2v-4zm38 35c0-1.1.9-2 2-2h6c1.1 0 2 .9 2 2v4c0 1.1-.9 2-2 2h-6c-1.1 0-2-.9-2-2v-4zm-30-21c0-2.8-2.2-5-5-5s-5 2.2-5 5c0 1.3.5 2.5 1.3 3.4l-1.3 2.6 2.6-1.3c.9.8 2.1 1.3 3.4 1.3 2.8 0 5-2.2 5-5zm40 10c0-2.8-2.2-5-5-5s-5 2.2-5 5c0 1.3.5 2.5 1.3 3.4l-1.3 2.6 2.6-1.3c.9.8 2.1 1.3 3.4 1.3 2.8 0 5-2.2 5-5z' fill='%23000000' fill-opacity='0.06'/%3E%3C/svg%3E")`;

export const WALLPAPERS = [
  {
    id: "doodle",
    name: "WhatsApp Doodle",
    style: { background: "#0b141a", backgroundImage: DOODLE_SVG, backgroundSize: "80px 80px" }
  },
  {
    id: "emerald",
    name: "Emerald Teal",
    style: { background: "#002b20", backgroundImage: DOODLE_SVG, backgroundSize: "80px 80px" }
  },
  {
    id: "midnight",
    name: "Midnight Blue",
    style: { background: "#0b132b", backgroundImage: DOODLE_SVG, backgroundSize: "80px 80px" }
  },
  {
    id: "sunset",
    name: "Sunset Orange",
    style: { background: "linear-gradient(135deg, #1c0a00, #361500)", backgroundImage: DOODLE_SVG, backgroundSize: "80px 80px" }
  },
  {
    id: "sakura",
    name: "Sakura Pink",
    style: { background: "#2b101c", backgroundImage: DOODLE_SVG, backgroundSize: "80px 80px" }
  },
  {
    id: "light-doodle",
    name: "Light Doodle",
    style: { background: "#e5ddd5", backgroundImage: DOODLE_LIGHT_SVG, backgroundSize: "80px 80px" }
  },
  {
    id: "solid-dark",
    name: "Solid Dark",
    style: { background: "#111b21", backgroundImage: "none" }
  },
  {
    id: "solid-light",
    name: "Solid Light",
    style: { background: "#eae6df", backgroundImage: "none" }
  }
];

export const useThemeStore = create((set) => ({
  theme: localStorage.getItem("chat-theme") || "dark",
  wallpaper: localStorage.getItem("chat-wallpaper") || "doodle",
  customWallpaperUrl: localStorage.getItem("chat-custom-wallpaper") || "",

  setTheme: (theme) => {
    localStorage.setItem("chat-theme", theme);
    document.documentElement.setAttribute("data-theme", theme);
    set({ theme });
  },

  setWallpaper: (wallpaper) => {
    localStorage.setItem("chat-wallpaper", wallpaper);
    set({ wallpaper });
  },

  setCustomWallpaperUrl: (url) => {
    localStorage.setItem("chat-custom-wallpaper", url);
    localStorage.setItem("chat-wallpaper", "custom");
    set({ customWallpaperUrl: url, wallpaper: "custom" });
  },

  removeCustomWallpaper: () => {
    localStorage.removeItem("chat-custom-wallpaper");
    localStorage.setItem("chat-wallpaper", "doodle");
    set({ customWallpaperUrl: "", wallpaper: "doodle" });
  }
}));