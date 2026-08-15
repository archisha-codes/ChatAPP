import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";

export const useChatStore = create((set, get) => ({
  messages: [],
  users: [],
  selectedUser: null,
  isUserLoading: false,
  isMessagesLoading: false,

  // Custom Nicknames State
  customNicknames: JSON.parse(localStorage.getItem("wa_custom_nicknames") || "{}"),

  // Last message map for sidebar previews: { [userId]: messageObject }
  lastMessagesMap: JSON.parse(localStorage.getItem("wa_last_messages") || "{}"),

  // Unread messages map: { [userId]: count }
  unreadCountsMap: JSON.parse(localStorage.getItem("wa_unread_counts") || "{}"),

  // Add-on Features State
  activeTab: "chats", // "chats" | "status" | "archived" | "calls"
  archivedUserIds: new Set(JSON.parse(localStorage.getItem("wa_archived_ids") || "[]")),
  activeCall: null, // null | { user: object, type: 'voice' | 'video', status: 'ringing' | 'connected' }

  statuses: [],

  setActiveTab: (tab) => set({ activeTab: tab }),

  setCustomNickname: (userId, nickname) => {
    const { customNicknames } = get();
    const updated = { ...customNicknames };
    if (nickname && nickname.trim()) {
      updated[userId] = nickname.trim();
      toast.success("Contact renamed!");
    } else {
      delete updated[userId];
      toast.success("Reset to original name");
    }
    localStorage.setItem("wa_custom_nicknames", JSON.stringify(updated));
    set({ customNicknames: updated });
  },

  getDisplayName: (user) => {
    if (!user) return "";
    const { customNicknames } = get();
    return customNicknames[user._id] || user.fullName || "User";
  },

  clearUnreadCount: (userId) => {
    if (!userId) return;
    const currentUnread = get().unreadCountsMap;
    if (currentUnread[userId]) {
      const updated = { ...currentUnread, [userId]: 0 };
      localStorage.setItem("wa_unread_counts", JSON.stringify(updated));
      set({ unreadCountsMap: updated });
    }
  },

  toggleArchiveUser: (userId) => {
    const { archivedUserIds } = get();
    const updated = new Set(archivedUserIds);
    if (updated.has(userId)) {
      updated.delete(userId);
      toast.success("Chat unarchived");
    } else {
      updated.add(userId);
      toast.success("Chat archived");
    }
    localStorage.setItem("wa_archived_ids", JSON.stringify(Array.from(updated)));
    set({ archivedUserIds: updated });
  },

  startCall: (user, type) => {
    set({
      activeCall: {
        user,
        type, // 'voice' | 'video'
        status: "ringing",
        startTime: new Date()
      }
    });
  },

  endCall: () => {
    set({ activeCall: null });
    toast("Call ended", { icon: "📞" });
  },

  addStatus: (caption, mediaUrl) => {
    const authUser = useAuthStore.getState().authUser;
    if (!authUser) return;

    const newStatus = {
      id: "st_" + Date.now(),
      userId: authUser._id,
      userName: authUser.fullName || "My Status",
      userPic: authUser.profilePic || "/avatar.png",
      timestamp: "Just now",
      caption: caption || "",
      mediaUrl: mediaUrl || null,
      color: "linear-gradient(135deg, #005c4b, #111b21)",
      isRead: false
    };

    set((state) => ({ statuses: [newStatus, ...state.statuses] }));
    toast.success("Status update added!");
  },

  getUsers: async () => {
    set({ isUserLoading: true });
    try {
      const res = await axiosInstance.get("/messages/users");
      set({ users: res.data });
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load users");
    } finally {
      set({ isUserLoading: false });
    }
  },

  getMessages: async (userId) => {
    set({ isMessagesLoading: true });
    try {
      const res = await axiosInstance.get(`/messages/${userId}`);
      const fetchedMessages = res.data;
      set({ messages: fetchedMessages });

      // Update last message map for this user
      if (fetchedMessages && fetchedMessages.length > 0) {
        const lastMsg = fetchedMessages[fetchedMessages.length - 1];
        const currentMap = get().lastMessagesMap;
        const updatedMap = { ...currentMap, [userId]: lastMsg };
        localStorage.setItem("wa_last_messages", JSON.stringify(updatedMap));
        set({ lastMessagesMap: updatedMap });
      }

      // Clear unread count on open
      get().clearUnreadCount(userId);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load messages");
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  sendMessage: async (messageData) => {
    const { selectedUser, messages } = get();
    try {
      const res = await axiosInstance.post(`/messages/send/${selectedUser._id}`, messageData);
      const newMsg = res.data;
      set({ messages: [...messages, newMsg] });

      // Update last message map for selected user
      const currentMap = get().lastMessagesMap;
      const updatedMap = { ...currentMap, [selectedUser._id]: newMsg };
      localStorage.setItem("wa_last_messages", JSON.stringify(updatedMap));
      set({ lastMessagesMap: updatedMap });
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to send message");
    }
  },

  subscribeToMessages: () => {
    const socket = useAuthStore.getState().socket;
    if (!socket) return;

    socket.off("newMessage");
    socket.on("newMessage", (newMessage) => {
      const authUserId = useAuthStore.getState().authUser?._id;
      const otherId = newMessage.senderId === authUserId ? newMessage.receiverId : newMessage.senderId;

      // Update last message map
      const currentMap = get().lastMessagesMap;
      const updatedMap = { ...currentMap, [otherId]: newMessage };
      localStorage.setItem("wa_last_messages", JSON.stringify(updatedMap));
      set({ lastMessagesMap: updatedMap });

      const currentSelected = get().selectedUser;
      if (currentSelected && currentSelected._id === newMessage.senderId) {
        set({ messages: [...get().messages, newMessage] });
        get().clearUnreadCount(newMessage.senderId);
      } else if (newMessage.senderId !== authUserId) {
        // Increment unread count for incoming message
        const currentUnread = get().unreadCountsMap;
        const newCount = (currentUnread[newMessage.senderId] || 0) + 1;
        const updatedUnread = { ...currentUnread, [newMessage.senderId]: newCount };
        localStorage.setItem("wa_unread_counts", JSON.stringify(updatedUnread));
        set({ unreadCountsMap: updatedUnread });
      }
    });
  },

  unsubscribeFromMessages: () => {
    const socket = useAuthStore.getState().socket;
    if (socket) socket.off("newMessage");
  },

  setSelectedUser: (selectedUser) => {
    if (selectedUser?._id) {
      get().clearUnreadCount(selectedUser._id);
    }
    set({ selectedUser, messages: [], isMessagesError: false });
  }
}));