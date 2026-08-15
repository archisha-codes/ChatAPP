import {create} from "zustand"
import { axiosInstance} from "../lib/axios.js"
import { toast } from 'react-hot-toast';
import {io} from "socket.io-client";

const BASE_URL = import.meta.env.MODE === "development" ? "http://localhost:3000" :"/";
export const useAuthStore = create((set, get) => ({
    authUser: null,
    isSigningUp:false,
    isLoggingIn:false,
    isUpdatingProfile:false,
    socket:null,
    isCheckingAuth:true,
    onlineUsers:[],

    checkAuth: async() => {
        try {
            const res = await axiosInstance.get("/auth/check");
            set({ authUser: res.data});
            get().connectSocket();
        }catch(error){
            set({authUser:null});
        } finally {
            set({ isCheckingAuth: false});
        }
    },
    signup:async (data) => {
        set({ isSigningUp:true});
        try {
            const res = await axiosInstance.post("/auth/signup",data);
            set({ authUser:res.data});
            toast.success("Account created successfully");
            get().connectSocket();
        }catch(error){
            toast.error(error?.response?.data?.message || "Signup failed");
        }finally {
            set({ isSigningUp:false});
        }
    },
    logout: async () => {
        try {
            await axiosInstance.post("/auth/logout");
            toast.success("Logged out successfully");
        } catch (error) {
            console.log("Logout API error:", error);
            toast.success("Logged out");
        } finally {
            set({ authUser: null });
            get().disconnectSocket();
        }
    },
    login:async (data) => {
        set({ isLoggingIn: true});
        try {
            const res = await axiosInstance.post("/auth/login",data);
            set({ authUser:res.data});
            toast.success("Logged in successfully");

            get().connectSocket();
        }catch(error){
            toast.error(error?.response?.data?.message || "Login failed. Is the server running?");

        } finally {
            set({ isLoggingIn:false})

        }
    },
    updateProfile:async (data) => {
        set({ isUpdatingProfile: true});
        try {
            const res = await axiosInstance.put("/auth/update-profile",data);
            set({authUser:res.data});
            toast.success("Profile updated successfully");
        }catch(error){
            console.log("error in update Profile:",error);
            toast.error(error?.response?.data?.message || "Profile update failed");
        }finally {
            set({isUpdatingProfile:false});
        }
    },

    connectSocket: () => {
        const {authUser } = get();
        if(!authUser || get().socket?.connected) return;

        const socket = io(BASE_URL, {
            query: {
                userId: authUser._id,
            },
        });
        socket.connect();

        set({ socket:socket});

        socket.on("getOnlineUsers",(userIds) => {
            set({ onlineUsers: userIds});
        });
    },
    disconnectSocket: () => {
        if (get().socket?.connected) get().socket.disconnect();
    }
}));