import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Copy,
  LogOut,
  MessageCircle,
  Share2,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { useRoom } from "../context/RoomContext";
import { Logo } from "../components/Logo";
import { PlayerCard } from "../components/PlayerCard";
import { ChatPanel } from "../components/ChatPanel";
import { RoomLobby } from "../components/RoomLobby";
import { GameScreen } from "../components/GameScreen";
import { RoomThemePicker } from "../components/RoomThemePicker";
import { SkeletonRoom } from "../components/SkeletonRoom";
import { copyText, shareRoom } from "../lib/clipboard";
import { isMuted, setMuted } from "../lib/session";
import { toast } from "../components/Toaster";

const THEME_GLOW: Record<string, string> = {
  midnight: "from-violet-600/25 via-fuchsia-500/15 to-indigo-700/20",
  rosewood: "from-rose-500/30 via-pink-400/15 to-fuchsia-600/20",
  aurora: "from-teal-400/25 via-sky-500/15 to-violet-600/25",
};

export default function RoomPage() {
  const { room, restoring, loadError, retryRestore, leaveRoom, setTheme, connected, reactions } = useRoom();
  const { code } = useParams();
  const navigate = useNavigate();
  const [chatOpen, setChatOpen] = useState(false);
  const [muted, setMutedState] = useState(isMuted());
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (room && code && code !== room.code) {
      navigate(`/room/${room.code}`, { replace: true });
    }
  }, [room, code, navigate]);

  useEffect(() => {
    document.title = room ? `Room ${room.code} · TWOGETHER` : "TWOGETHER";
    return () => {
      document.title = "TWOGETHER · Different places. One playground.";
    };
  }, [room]);

  if (restoring) return <SkeletonRoom />;

  if (!room) {
    return (
      <div className="grid min-h-screen place-items-center px-4">
        <div className="card max-w-md p-7 text-center">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-fuchsia-500/15 text-fuchsia-300">
            <X className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-bold">No room to show</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {loadError || "This room does not exist, is full, or has expired. Ask your partner for a fresh code."}
          </p>
          <div className="mt-5 flex flex-col gap-2">
            {code && (
              <button className="btn btn-primary" onClick={() => navigate(`/join?code=${code}`)}>
                Join room {code}
              </button>
            )}
            <button className="btn btn-secondary" onClick={retryRestore}>
              Try to reconnect
            </button>
            <Link to="/" className="btn btn-ghost">Back home</Link>
          </div>
        </div>
      </div>
    );
  }

  const partner = room.players[room.you === "A" ? "B" : "A"];
  const me = room.players[room.you];
  const online = me?.connected && partner?.connected;

  const copyCode = async () => {
    const ok = await copyText(room.code);
    toast(ok ? `Room code ${room.code} copied.` : "Copy failed. Select the code by hand.", ok ? "success" : "error");
  };

  const share = async () => {
    const result = await shareRoom(room.code);
    if (result === "copied") toast("Invite link copied.", "success");
    if (result === "shared") toast("Invitation sent.", "success");
    if (result === "failed") toast("Sharing was cancelled or blocked.", "error");
  };

  const toggleMute = () => {
    const next = !muted;
    setMutedState(next);
    setMuted(next);
    toast(next ? "Sound muted." : "Sound on.", "info");
  };

  return (
    <div className="relative min-h-screen">
      <div className={`pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b ${THEME_GLOW[room.theme] ?? THEME_GLOW.midnight} blur-2xl`} />

      <header className="sticky top-0 z-40 border-b border-[color:var(--border)] bg-[color:var(--bg-0)]/70 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-2 px-3 py-3 sm:px-6">
          <Logo compact />
          <button onClick={copyCode} className="chip !py-1.5 font-mono !text-sm tracking-[0.2em]" title="Copy room code">
            {room.code} <Copy className="h-3.5 w-3.5" />
          </button>
          <button className="btn btn-secondary btn-sm" onClick={share}>
            <Share2 className="h-3.5 w-3.5" /> Invite
          </button>
          <span className={`hidden items-center gap-1 text-[11px] sm:inline-flex ${online ? "text-emerald-300" : "text-amber-300"}`}>
            {connected && online ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
            {connected ? (online ? "both online" : "waiting for partner") : "reconnecting"}
          </span>

          <div className="ml-auto flex items-center gap-1.5">
            <div className="hidden sm:block">
              <RoomThemePicker value={room.theme} onChange={setTheme} compact />
            </div>
            <button className="grid h-9 w-9 place-items-center rounded-full border border-[color:var(--border)] text-muted hover:text-[color:var(--text)]" onClick={toggleMute} aria-label={muted ? "Unmute sound" : "Mute sound"}>
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button className="btn btn-danger btn-sm" onClick={() => setLeaving(true)}>
              <LogOut className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Leave</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-7xl px-3 pb-24 pt-4 sm:px-6">
        <div className="mb-4 grid grid-cols-2 gap-2 sm:gap-3">
          <PlayerCard player={me} label="You" score={room.scoreboard[room.you]} />
          <PlayerCard player={partner} label="Partner" score={partner ? room.scoreboard[room.you === "A" ? "B" : "A"] : undefined} waiting={!partner} />
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0">{room.game ? <GameScreen /> : <RoomLobby />}</div>
          <aside className="hidden min-h-[420px] lg:block">
            <div className="sticky top-20 h-[calc(100vh-6rem)] max-h-[720px]">
              <ChatPanel />
            </div>
          </aside>
        </div>
      </div>

      <button
        onClick={() => setChatOpen(true)}
        className="fixed bottom-5 right-4 z-40 flex items-center gap-2 rounded-full bg-[#b51e35] px-4 py-3 text-sm font-semibold text-[#fdf1de] ring-1 ring-[#d7a45a]/60 lg:hidden"
      >
        <MessageCircle className="h-4 w-4" /> Chat
        {room.chat.length > 0 && (
          <span className="rounded-full bg-white/25 px-1.5 text-[10px]">{room.chat.length}</span>
        )}
      </button>

      <AnimatePresence>
        {chatOpen && (
          <div className="fixed inset-0 z-[65] flex flex-col justify-end lg:hidden">
            <motion.div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setChatOpen(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="relative z-10 h-[75vh] p-3"
            >
              <div className="mb-2 flex justify-end">
                <button className="btn btn-secondary btn-sm" onClick={() => setChatOpen(false)} aria-label="Close chat">
                  <X className="h-4 w-4" /> Close
                </button>
              </div>
              <div className="h-[calc(100%-2.5rem)]">
                <ChatPanel />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="pointer-events-none fixed inset-0 z-[45] overflow-hidden">
        <AnimatePresence>
          {reactions.map((reaction) => (
            <motion.span
              key={reaction.id}
              initial={{ opacity: 0, y: 40, scale: 0.6 }}
              animate={{ opacity: 1, y: -180, scale: 1.4 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2.4, ease: "easeOut" }}
              className={`absolute bottom-24 text-4xl ${reaction.slot === room.you ? "left-8" : "right-8"}`}
            >
              {reaction.emoji}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {leaving && (
          <div className="fixed inset-0 z-[75] grid place-items-center px-4">
            <motion.div className="absolute inset-0 bg-black/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setLeaving(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} className="card relative z-10 max-w-sm p-6 text-center">
              <h2 className="font-display text-xl font-bold">Leave this room?</h2>
              <p className="mt-2 text-sm text-muted">
                Your seat will be released. {partner ? `${partner.nickname} will return to the lobby.` : "The room will be deleted."} The chat and game state are cleared.
              </p>
              <div className="mt-5 flex gap-2">
                <button className="btn btn-secondary flex-1" onClick={() => setLeaving(false)}>Stay</button>
                <button className="btn btn-danger flex-1" onClick={() => void leaveRoom()}>Leave room</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {!connected && (
        <div className="fixed inset-x-0 bottom-0 z-50 bg-amber-500/90 px-4 py-2 text-center text-xs font-semibold text-amber-950">
          Connection lost. Trying to reconnect — your seat and game are saved.
        </div>
      )}
    </div>
  );
}
