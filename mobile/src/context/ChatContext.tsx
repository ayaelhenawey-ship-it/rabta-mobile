import Constants from "expo-constants";
import React, { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useSelector } from "react-redux";
import { io, type Socket } from "socket.io-client";
import type { RootState } from "../store/store";

type ChatContextType = {
  socket: Socket | null;
  isConnected: boolean;
};

const ChatContext = createContext<ChatContextType>({ socket: null, isConnected: false });

export const useChat = () => useContext(ChatContext);

function getApiBase(): string {
  return (
    (Constants.expoConfig?.extra?.apiBaseUrl as string | undefined) ||
    process.env.EXPO_PUBLIC_API_BASE_URL ||
    "http://localhost:5000/api/v1"
  );
}

function getSocketUrl(): string {
  const base = getApiBase().replace(/\/$/, "");
  return base.replace(/\/api\/v1$/, "");
}

export const ChatProvider = ({ children }: { children: ReactNode }) => {
  const token = useSelector((s: RootState) => s.auth.token);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!token) {
      setSocket(null);
      setIsConnected(false);
      return;
    }

    const url = getSocketUrl();
    const s = io(url, {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    s.on("connect", () => setIsConnected(true));
    s.on("disconnect", () => setIsConnected(false));

    setSocket(s);

    return () => {
      s.disconnect();
      setIsConnected(false);
    };
  }, [token]);

  const value = useMemo(() => ({ socket, isConnected }), [socket, isConnected]);

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};
