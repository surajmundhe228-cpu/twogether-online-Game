import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Copy, Dices, ExternalLink, Heart, Lock, Share2, Sparkles, Users, Wand2, X } from "lucide-react";
import { useRoom } from "../context/RoomContext";
import { GAMES, gamesByCategory, CATEGORIES, type CategoryId, type GameMeta } from "../lib/catalog";
import { GameCard } from "./GameCard";
import { Avatar } from "./Avatar";
import { Modal } from "./Modal";
import { AgeGate } from "./AgeGate";
import { copyText, shareRoom } from "../lib/clipboard";
import { adultOk, getCustomCards, setAdultOk } from "../lib/session";
import { toast } from "./Toaster";
import { playSound } from "../lib/sound";

const DAILY = [
  "What is one small thing your partner did recently that you never thanked them for?",
  "If tonight had no budget or distance, where would you take each other?",
  "What song instantly reminds you of your partner, and why?",
  "Which shared memory still makes you laugh out loud?",
  "What is one thing you want to be better at together this year?",
  "What was your first thought when you saw your partner's first message?",
  "Describe your perfect ordinary day together in three sentences.",
];

export function RoomLobby() {
  const { room, startGame, setConsent, setTheme } = useRoom();
  const [category, setCategory] = useState<CategoryId>("classic");
  const [gateOpen, setGateOpen] = useState(false);
  const [dailyOpen, setDailyOpen] = useState(false);
  const [wheelOpen, setWheelOpen] = useState(false);
  const [unlocked, setUnlocked] = useState(adultOk());
  const [spinning, setSpinning] = useState(false);
  const [wheelResult, setWheelResult] = useState<GameMeta | null>(null);
  const [rotation, setRotation] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);

  if (!room) return null;
  const partner = room.players[room.you === "A" ? "B" : "A"];
  const me = room.players[room.you];
  const waiting = !partner;
  const bothOnline = Boolean(me?.connected && partner?.connected);
  const games = useMemo(() => gamesByCategory(category), [category]);
  const daily = DAILY[Math.floor(Date.now() / 86_400_000) % DAILY.length];

  const canStartSpicy = Boolean(
    unlocked && me?.adultConsent && partner?.adultConsent && partner?.connected,
  );

  const launch = async (game: GameMeta) => {
    if (!partner) {
      toast("Wait for your partner to join first.", "info");
      return;
    }
    if (!partner.connected) {
      toast("Your partner is offline. The game will wait until they return.", "error");
      return;
    }
    if (game.spicy && !canStartSpicy) {
      if (!unlocked) {
        setGateOpen(true);
      } else {
        toast("Both players must confirm 18+ before an adult game starts.", "error");
        if (!me?.adultConsent) await setConsent(true);
      }
      return;
    }
    setBusy(game.id);
    playSound("click");
    const custom = getCustomCards().map((card) => card.text);
    const res = await startGame(game.id, { customCards: custom, bestOf: 3 });
    setBusy(null);
    if (res.ok) playSound("join");
  };

  const randomGame = () => {
    const pool = GAMES.filter((g) => (!g.spicy || canStartSpicy) && g.id !== room.game?.id);
    const game = pool[Math.floor(Math.random() * pool.length)];
    void launch(game);
  };

  const spin = () => {
    if (spinning) return;
    const pool = CATEGORIES.flatMap((c) => (c.id === "spicy" ? [] : gamesByCategory(c.id)));
    const index = Math.floor(Math.random() * pool.length);
    const result = pool[index];
    setWheelResult(null);
    setSpinning(true);
    setRotation((value) => value + 1800 + (360 - (index / pool.length) * 360));
    window.setTimeout(() => {
      setSpinning(false);
      setWheelResult(result);
      playSound("pop");
    }, 3200);
  };

  const copyCode = async () => {
    const ok = await copyText(room.code);
    toast(ok ? `Room code ${room.code} copied.` : "Copy failed. Select the code by hand.", ok ? "success" : "error");
  };

  const share = async () => {
    const result = await shareRoom(room.code);
    if (result === "copied") toast("Invite link copied. Send it to your partner.", "success");
    if (result === "shared") toast("Invitation sent.", "success");
    if (result === "failed") toast("Sharing was cancelled or blocked.", "error");
  };

  if (waiting) {
    return (
      <div>
        <div className="card relative overflow-hidden p-6 text-center sm:p-10">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-500 via-fuchsia-400 to-pink-400" />
          <div className="mx-auto mb-4 flex w-fit items-center gap-3">
            <span className="animate-float">
              <Avatar avatar={me?.avatar ?? "cat"} color={me?.color} size="lg" />
            </span>
            <span className="grid h-8 w-8 place-items-center rounded-full border border-fuchsia-300/30 bg-fuchsia-500/15 text-fuchsia-300">
              <Heart className="h-4 w-4 fill-current" />
            </span>
            <span className="grid h-20 w-20 place-items-center rounded-full border-2 border-dashed border-[color:var(--border-strong)] bg-[color:var(--panel-soft)] text-muted">
              <Users className="h-7 w-7" />
            </span>
          </div>
          <span className="chip mx-auto mb-3">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-300" /> Waiting for your partner
          </span>
          <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Your room is ready</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Send this code to the one person you want beside you. The room is private and holds exactly two players.
          </p>

          <div className="mx-auto mt-5 max-w-xs">
            <button onClick={copyCode} className="code-display group w-full transition hover:border-fuchsia-300/60" aria-label="Copy room code">
              <span className="block text-[10px] font-sans font-semibold uppercase tracking-widest text-muted">Room code</span>
              {room.code}
              <span className="mt-1 flex items-center justify-center gap-1 text-[10px] font-sans font-medium text-muted">
                <Copy className="h-3 w-3" /> tap to copy
              </span>
            </button>
          </div>

          <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
            <button className="btn btn-primary" onClick={share}>
              <Share2 className="h-4 w-4" /> Share invitation
            </button>
            <button className="btn btn-secondary" onClick={copyCode}>
              <Copy className="h-4 w-4" /> Copy code
            </button>
          </div>
          <p className="mt-3 text-[11px] text-muted">Invitation link: {window.location.origin}/join?code={room.code}</p>

          <div className="mt-6 grid gap-2 text-left sm:grid-cols-3">
            {["Pick a nickname", "Share the code", "Start playing"].map((step, index) => (
              <div key={step} className={`rounded-xl px-3 py-2 text-[11px] ${index === 1 ? "bg-fuchsia-500/15 text-fuchsia-100" : "bg-[color:var(--panel-soft)] text-muted"}`}>
                <span className="mr-1 font-bold">{index + 1}.</span> {step}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 card p-4">
          <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
            <Sparkles className="h-3.5 w-3.5 text-fuchsia-300" /> Games waiting for you
          </p>
          <div className="flex flex-wrap gap-1.5">
            {GAMES.slice(0, 10).map((game) => (
              <span key={game.id} className="chip !text-[11px]">
                {game.name}
              </span>
            ))}
            <Link to="/games" className="chip !text-[11px]">
              +{GAMES.length - 10} more
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="card mb-4 flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <h2 className="font-display text-xl font-bold">Choose tonight's game</h2>
          <p className="text-xs text-muted">
            {bothOnline ? "You are both online. Pick anything." : "One player is reconnecting. Starting is paused."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-secondary btn-sm" onClick={randomGame} disabled={!bothOnline}>
            <Dices className="h-4 w-4" /> Random game
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => setWheelOpen(true)} disabled={!bothOnline}>
            <Wand2 className="h-4 w-4" /> Spin the wheel
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => setDailyOpen(true)}>
            <Heart className="h-4 w-4" /> Daily question
          </button>
        </div>
      </div>

      <div className="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto pb-1">
        {CATEGORIES.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              setCategory(item.id);
              if (item.id === "spicy" && !unlocked) setGateOpen(true);
            }}
            className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
              category === item.id
                ? "bg-[#b51e35] text-[#fdf1de] ring-1 ring-[#d7a45a]/60"
                : "border border-[color:var(--border)] text-muted hover:text-[color:var(--text)]"
            }`}
          >
            {item.id === "spicy" && <Lock className="mr-1 inline h-3 w-3" />}
            {item.label}
          </button>
        ))}
      </div>

      {category === "spicy" && (
        <div className="mb-4 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold">
                <Lock className="h-4 w-4 text-rose-300" /> 18+ section
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Both players must confirm they are adults. Every card can be skipped and consent can be withdrawn at any
                time. Answers are never stored.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                className={`btn btn-sm ${me?.adultConsent ? "btn-secondary" : "btn-primary"}`}
                onClick={() => {
                  if (!unlocked) {
                    setGateOpen(true);
                    return;
                  }
                  void setConsent(!me?.adultConsent);
                }}
              >
                {me?.adultConsent ? "Withdraw my consent" : "I am 18+ — confirm"}
              </button>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
            <span className={`chip ${me?.adultConsent ? "!border-emerald-300/40 !text-emerald-200" : ""}`}>
              You: {me?.adultConsent ? "confirmed" : "not confirmed"}
            </span>
            <span className={`chip ${partner?.adultConsent ? "!border-emerald-300/40 !text-emerald-200" : ""}`}>
              {partner?.nickname}: {partner?.adultConsent ? "confirmed" : "not confirmed"}
            </span>
          </div>
          {!canStartSpicy && <p className="mt-2 text-[11px] text-rose-200">Waiting for both confirmations before an adult game can start.</p>}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {games.map((game) => (
          <div key={game.id} className={`transition ${!bothOnline ? "pointer-events-none opacity-50" : ""}`}>
            <GameCard game={game} onPlay={(g) => void launch(g)} compact />
            {busy === game.id && <p className="mt-1 text-center text-[11px] text-muted">Starting…</p>}
          </div>
        ))}
      </div>

      <div className="card mt-4 flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
        <p className="flex items-center gap-2 text-muted">
          <Sparkles className="h-4 w-4 text-fuchsia-300" /> Custom questions are added to your next card game.
        </p>
        <Link to="/custom" className="inline-flex items-center gap-1 font-semibold text-fuchsia-300 hover:underline">
          Open custom questions <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-muted">
        Room theme:
        {["midnight", "rosewood", "aurora"].map((theme) => (
          <button
            key={theme}
            onClick={() => setTheme(theme)}
            className={`rounded-full px-2 py-1 capitalize ${room.theme === theme ? "bg-white/10 font-semibold text-[color:var(--text)]" : "hover:text-[color:var(--text)]"}`}
          >
            {theme}
          </button>
        ))}
      </div>

      <AgeGate
        open={gateOpen}
        onClose={() => {
          setGateOpen(false);
          if (category === "spicy" && !unlocked) setCategory("classic");
        }}
        onConfirm={() => {
          setAdultOk(true);
          setUnlocked(true);
          void setConsent(true);
          toast("18+ unlocked. Both players still need to confirm.", "success");
        }}
      />

      <Modal open={dailyOpen} onClose={() => setDailyOpen(false)} title="Daily couple question">
        <div className="text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-violet-500/40 to-pink-500/40 text-fuchsia-200 ring-1 ring-white/10">
            <Heart className="h-6 w-6" />
          </span>
          <p className="mt-4 font-display text-xl font-bold leading-snug">“{daily}”</p>
          <p className="mt-3 text-sm text-muted">Take your time. There is no score and no timer tonight.</p>
          <button className="btn btn-secondary mt-5" onClick={() => setDailyOpen(false)}>Close</button>
        </div>
      </Modal>

      <Modal open={wheelOpen} onClose={() => setWheelOpen(false)} title="Spin the wheel">
        <div className="text-center">
          <div className="relative mx-auto mt-2 h-52 w-52">
            <motion.div
              className="absolute inset-0 rounded-full border-4 border-white/20"
              style={{
                background:
                  "conic-gradient(#8b5cf6 0 45deg,#ec4899 45deg 90deg,#22d3ee 90deg 135deg,#fbbf24 135deg 180deg,#34d399 180deg 225deg,#f472b6 225deg 270deg,#a78bfa 270deg 315deg,#fb923c 315deg 360deg)",
              }}
              animate={{ rotate: rotation }}
              transition={{ duration: 3.1, ease: [0.15, 0.9, 0.12, 1] }}
            />
            <div className="absolute inset-[30%] grid place-items-center rounded-full bg-[color:var(--panel-solid)] text-fuchsia-200 shadow-inner">
              <Wand2 className="h-7 w-7" />
            </div>
          </div>
          <div className="mt-5 min-h-16">
            <AnimatePresence mode="wait">
              {wheelResult ? (
                <motion.div key={wheelResult.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                  <p className="text-sm text-muted">Tonight's game is</p>
                  <div className="mx-auto mt-2 flex items-center justify-center gap-2">
                    <span className="art-frame h-10 w-10 rounded-lg border border-[color:var(--border)]">
                      <img src={wheelResult.art} alt="" />
                    </span>
                    <p className="font-display text-xl font-bold">{wheelResult.name}</p>
                  </div>
                  <button
                    className="btn btn-primary mt-3"
                    onClick={() => {
                      setWheelOpen(false);
                      void launch(wheelResult);
                    }}
                  >
                    Start this game
                  </button>
                </motion.div>
              ) : (
                <p className="text-sm text-muted">{spinning ? "Spinning…" : "Spin to let chance choose your night."}</p>
              )}
            </AnimatePresence>
          </div>
          <div className="mt-3 flex justify-center gap-2">
            <button className="btn btn-secondary btn-sm" onClick={spin} disabled={spinning}>
              <Dices className="h-4 w-4" /> {wheelResult ? "Spin again" : "Spin"}
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setWheelOpen(false)}>
              <X className="h-4 w-4" /> Close
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
