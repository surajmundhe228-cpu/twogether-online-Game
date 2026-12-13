import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import { emitAck, socket } from "../lib/socket";
import { clearSession, getSession, setSession } from "../lib/session";
import { playSound } from "../lib/sound";
import type { Ack, GameAction, Profile, RoomView } from "../types";
import { toast } from "../components/Toaster";

interface Reaction {
  id: number;
  slot: string;
  emoji: string;
}

interface RoomContextValue {
  room: RoomView | null;
  connected: boolean;
  restoring: boolean;
  loadError: string | null;
  partnerTyping: boolean;
  reactions: Reaction[];
  createRoom: (profile: Profile, theme: string) => Promise<Ack>;
  joinRoom: (code: string, profile: Profile) => Promise<Ack>;
  leaveRoom: () => Promise<void>;
  retryRestore: () => void;
  clearLoadError: () => void;
  sendChat: (text: string) => Promise<Ack>;
  sendReaction: (emoji: string) => void;
  setTyping: (typing: boolean) => void;
  clearChat: () => Promise<Ack>;
  startGame: (gameId: string, options?: Record<string, any>) => Promise<Ack>;
  sendAction: (action: GameAction) => void;
  restartGame: () => Promise<Ack>;
  exitGame: () => Promise<Ack>;
  setTheme: (theme: string) => void;
  setConsent: (consent: boolean) => Promise<Ack>;
  updateProfile: (patch: Partial<Profile>) => void;
  setRoomFromState: (room: RoomView) => void;
}

const RoomContext = createContext<RoomContextValue | null>(null);

export function RoomProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [room, setRoom] = useState<RoomView | null>(null);
  const [connected, setConnected] = useState(socket.connected);
  const [restoring, setRestoring] = useState(Boolean(getSession()));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [reactions, setReactions] = useState<Reaction[]>([]);
  const typingTimer = useRef<number | null>(null);
  const restoreAttempt = useRef(0);

  const restore = useCallback(() => {
    const session = getSession();
    if (!session) {
      setRestoring(false);
      return;
    }
    const attempt = ++restoreAttempt.current;
    setRestoring(true);
    emitAck("room:reconnect", session).then((res) => {
      if (attempt !== restoreAttempt.current) return;
      setRestoring(false);
      if (res.ok && res.room) {
        setRoom(res.room as RoomView);
        setLoadError(null);
      } else {
        clearSession();
        setRoom(null);
        setLoadError(res.ok ? "The room could not be restored." : res.error);
      }
    });
  }, []);

  useEffect(() => {
    const onConnect = () => {
      setConnected(true);
      if (getSession()) restore();
    };
    const onDisconnect = () => {
      setConnected(false);
      toast("Connection lost. Trying to reconnect…", "error");
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);

    if (socket.connected) restore();

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, [restore]);

  useEffect(() => {
    const onState = (next: RoomView) => {
      setRoom(next);
      setLoadError(null);
      setRestoring(false);
    };

    const onClosed = () => {
      clearSession();
      setRoom(null);
      setPartnerTyping(false);
      navigate("/", { replace: true });
      toast("You left the room.", "info");
    };

    const onTyping = (payload: { typing: boolean }) => {
      setPartnerTyping(Boolean(payload?.typing));
      if (typingTimer.current) window.clearTimeout(typingTimer.current);
      if (payload?.typing) {
        typingTimer.current = window.setTimeout(() => setPartnerTyping(false), 3000);
      }
    };

    const onReaction = (payload: { slot: string; emoji: string }) => {
      const id = Date.now() + Math.random();
      setReactions((prev) => [...prev.slice(-6), { id, slot: payload.slot, emoji: payload.emoji }]);
      window.setTimeout(() => setReactions((prev) => prev.filter((r) => r.id !== id)), 2600);
    };

    const onOffline = (payload: { message?: string }) => {
      toast(payload?.message || "Your partner lost connection.", "error");
      playSound("error");
    };
    const onBack = () => {
      toast("Your partner is back online.", "success");
      playSound("join");
    };

    socket.on("room:state", onState);
    socket.on("room:closed", onClosed);
    socket.on("chat:typing", onTyping);
    socket.on("room:reaction", onReaction);
    socket.on("room:partner-offline", onOffline);
    socket.on("room:partner-reconnected", onBack);

    return () => {
      socket.off("room:state", onState);
      socket.off("room:closed", onClosed);
      socket.off("chat:typing", onTyping);
      socket.off("room:reaction", onReaction);
      socket.off("room:partner-offline", onOffline);
      socket.off("room:partner-reconnected", onBack);
    };
  }, [navigate]);

  const createRoom = useCallback(async (profile: Profile, theme: string) => {
    const res = await emitAck("room:create", { profile, theme });
    if (res.ok) {
      setSession({ code: res.code, sessionId: res.sessionId });
      setRoom(res.room as RoomView);
      setLoadError(null);
      setRestoring(false);
    }
    return res;
  }, []);

  const joinRoom = useCallback(async (code: string, profile: Profile) => {
    const res = await emitAck("room:join", { code, profile });
    if (res.ok) {
      setSession({ code: res.code, sessionId: res.sessionId });
      setRoom(res.room as RoomView);
      setLoadError(null);
      setRestoring(false);
    }
    return res;
  }, []);

  const leaveRoom = useCallback(async () => {
    await emitAck("room:leave", {});
    clearSession();
    setRoom(null);
    setLoadError(null);
    navigate("/", { replace: true });
  }, [navigate]);

  const sendChat = useCallback(async (text: string) => {
    const res = await emitAck("chat:send", { text });
    if (!res.ok) toast(res.error, "error");
    return res;
  }, []);

  const sendReaction = useCallback((emoji: string) => {
    socket.emit("chat:reaction", { emoji });
  }, []);

  const setTyping = useCallback((typing: boolean) => {
    socket.emit("chat:typing", { typing });
  }, []);

  const clearChat = useCallback(async () => {
    const res = await emitAck("chat:clear", {});
    if (!res.ok) toast(res.error, "error");
    return res;
  }, []);

  const startGame = useCallback(async (gameId: string, options: Record<string, any> = {}) => {
    const res = await emitAck("game:start", { gameId, options });
    if (!res.ok) toast(res.error, "error");
    return res;
  }, []);

  const sendAction = useCallback((action: GameAction) => {
    emitAck("game:action", { action }).then((res) => {
      if (!res.ok) toast(res.error, "error");
    });
  }, []);

  const restartGame = useCallback(async () => {
    const res = await emitAck("game:restart", {});
    if (!res.ok) toast(res.error, "error");
    return res;
  }, []);

  const exitGame = useCallback(async () => {
    const res = await emitAck("game:exit", {});
    if (!res.ok) toast(res.error, "error");
    return res;
  }, []);

  const setTheme = useCallback((theme: string) => {
    socket.emit("room:theme", { theme });
  }, []);

  const setConsent = useCallback(async (consent: boolean) => {
    const res = await emitAck("room:adult-consent", { consent });
    if (!res.ok) toast(res.error, "error");
    return res;
  }, []);

  const updateProfile = useCallback((patch: Partial<Profile>) => {
    socket.emit("profile:update", patch);
  }, []);

  const value = useMemo<RoomContextValue>(
    () => ({
      room,
      connected,
      restoring,
      loadError,
      partnerTyping,
      reactions,
      createRoom,
      joinRoom,
      leaveRoom,
      retryRestore: restore,
      clearLoadError: () => setLoadError(null),
      sendChat,
      sendReaction,
      setTyping,
      clearChat,
      startGame,
      sendAction,
      restartGame,
      exitGame,
      setTheme,
      setConsent,
      updateProfile,
      setRoomFromState: setRoom,
    }),
    [
      room,
      connected,
      restoring,
      loadError,
      partnerTyping,
      reactions,
      createRoom,
      joinRoom,
      leaveRoom,
      restore,
      sendChat,
      sendReaction,
      setTyping,
      clearChat,
      startGame,
      sendAction,
      restartGame,
      exitGame,
      setTheme,
      setConsent,
      updateProfile,
    ],
  );

  return <RoomContext.Provider value={value}>{children}</RoomContext.Provider>;
}

export function useRoom() {
  const ctx = useContext(RoomContext);
  if (!ctx) throw new Error("useRoom must be used inside RoomProvider");
  return ctx;
}

export function usePartner() {
  const { room } = useRoom();
  if (!room) return null;
  return room.players[room.you === "A" ? "B" : "A"];
}

export function useMe() {
  const { room } = useRoom();
  if (!room) return null;
  return room.players[room.you];
}
