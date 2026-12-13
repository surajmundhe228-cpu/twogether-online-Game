import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, HeartHandshake, KeyRound, Loader2, Lock, Sparkles, Users } from "lucide-react";
import { Section } from "../components/SiteLayout";
import { HeroArt } from "../components/HeroArt";
import { HowItWorks } from "../components/HowItWorks";
import { GameCard } from "../components/GameCard";
import { Modal } from "../components/Modal";
import { ProfileForm } from "../components/ProfileForm";
import { RoomThemePicker } from "../components/RoomThemePicker";
import { useRoom } from "../context/RoomContext";
import { CATEGORIES, GAMES, gamesByCategory } from "../lib/catalog";
import { saveProfile } from "../lib/session";

const DAILY = [
  "What is one small thing your partner did recently that you never thanked them for?",
  "If tonight had no budget or distance, where would you take each other?",
  "What song instantly reminds you of your partner, and why?",
  "Which shared memory still makes you laugh out loud?",
  "What is one thing you want to be better at together this year?",
  "What was your first thought when you saw your partner's first message?",
  "Describe your perfect ordinary day together in three sentences.",
];

const dailyQuestion = DAILY[Math.floor(Date.now() / 86_400_000) % DAILY.length];
const featured = ["tictactoe", "connect4", "truth-or-dare", "couple-trivia", "drawguess", "love-language"];

export default function Home() {
  const navigate = useNavigate();
  const { room, createRoom, joinRoom } = useRoom();
  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [theme, setTheme] = useState("midnight");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [code, setCode] = useState("");

  const doCreate = async (profile: Parameters<typeof saveProfile>[0]) => {
    setLoading(true);
    setError("");
    saveProfile(profile);
    const res = await createRoom(profile, theme);
    setLoading(false);
    if (res.ok) {
      setCreateOpen(false);
      navigate(`/room/${res.code}`);
    } else {
      setError(res.error);
    }
  };

  const doJoin = async (profile: Parameters<typeof saveProfile>[0]) => {
    if (code.trim().length !== 6) {
      setError("Enter the 6-character room code.");
      return;
    }
    setLoading(true);
    setError("");
    saveProfile(profile);
    const res = await joinRoom(code.trim().toUpperCase(), profile);
    setLoading(false);
    if (res.ok) {
      setJoinOpen(false);
      navigate(`/room/${res.code}`);
    } else {
      setError(res.error);
    }
  };

  const goToGames = () => {
    navigate("/games");
  };

  return (
    <div>
      <Section className="relative pb-10 pt-10 sm:pt-16 lg:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="chip mb-4 inline-flex">
              <Sparkles className="h-3.5 w-3.5" /> Two hearts. One room. Endless fun.
            </span>
            <h1 className="max-w-xl font-display text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-6xl">
              Distance means nothing{" "}
              <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-pink-300 bg-clip-text text-transparent">
                when you play together.
              </span>
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
              Your own little world for games, laughs, challenges and unforgettable moments.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button className="btn btn-primary text-base" onClick={() => (room ? navigate(`/room/${room.code}`) : setCreateOpen(true))}>
                <HeartHandshake className="h-5 w-5" />
                {room ? "Back to your room" : "Create a Room"}
              </button>
              <button className="btn btn-secondary text-base" onClick={() => (room ? navigate(`/room/${room.code}`) : setJoinOpen(true))}>
                <KeyRound className="h-5 w-5" /> Join a Room
              </button>
            </div>

            <p className="mt-4 flex items-center gap-2 text-xs text-muted">
              <Lock className="h-3.5 w-3.5" /> No accounts. No downloads. Just play together.
            </p>
          </motion.div>

          <HeroArt />
        </div>

        <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { value: `${GAMES.length}`, label: "games and challenges" },
            { value: "2", label: "players per private room" },
            { value: "0", label: "accounts or passwords" },
            { value: "Live", label: "real-time sync" },
          ].map((stat) => (
            <div key={stat.label} className="card p-4 text-center">
              <p className="font-display text-2xl font-extrabold text-fuchsia-200">{stat.value}</p>
              <p className="mt-1 text-[11px] leading-tight text-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section className="py-14">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">How it works</p>
            <h2 className="mt-1 font-display text-3xl font-extrabold sm:text-4xl">From code to date night in 30 seconds</h2>
          </div>
          <Link to="/how-it-works" className="hidden text-sm font-semibold text-fuchsia-300 hover:underline sm:inline-flex">
            Read the details <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </div>
        <HowItWorks />
      </Section>

      <Section className="py-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Featured games</p>
            <h2 className="mt-1 font-display text-3xl font-extrabold sm:text-4xl">Pick a game, start the night</h2>
            <p className="mt-1 max-w-lg text-sm text-muted">Every card opens a real, synchronised two-player game.</p>
          </div>
          <Link to="/games" className="btn btn-secondary btn-sm">
            Open the library <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((id) => {
            const game = GAMES.find((g) => g.id === id)!;
            return <GameCard key={id} game={game} onPlay={() => goToGames()} />;
          })}
        </div>
      </Section>

      <Section className="py-14">
        <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
          <div className="card relative overflow-hidden p-6 sm:p-8">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-fuchsia-500/20 blur-3xl" />
            <p className="eyebrow">Daily couple question</p>
            <h2 className="mt-2 max-w-lg font-display text-2xl font-bold leading-snug sm:text-3xl">“{dailyQuestion}”</h2>
            <p className="mt-3 text-sm text-muted">Ask it tonight. No points, no timer — just the two of you.</p>
            <button className="btn btn-primary mt-5" onClick={() => (room ? navigate(`/room/${room.code}`) : setCreateOpen(true))}>
              Talk about it in a room
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {CATEGORIES.map((category) => (
              <Link
                key={category.id}
                to="/games"
                className="card-soft group p-4 transition hover:border-fuchsia-400/40 hover:bg-fuchsia-500/5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{category.emoji}</span>
                  <span className="text-[10px] text-muted">{gamesByCategory(category.id).length} games</span>
                </div>
                <p className="mt-2 font-display text-sm font-bold leading-tight">{category.label}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-muted">{category.blurb}</p>
              </Link>
            ))}
          </div>
        </div>
      </Section>

      <Section className="py-16">
        <div className="relative overflow-hidden rounded-[32px] border border-fuchsia-300/20 bg-gradient-to-br from-violet-700/40 via-fuchsia-600/30 to-rose-500/25 p-8 text-center sm:p-12">
          <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_20%_0%,rgba(255,255,255,.6),transparent_35%),radial-gradient(circle_at_80%_100%,rgba(255,255,255,.4),transparent_35%)]" />
          <div className="relative">
            <Users className="mx-auto mb-3 h-8 w-8 text-fuchsia-100" />
            <h2 className="font-display text-3xl font-extrabold text-white sm:text-4xl">Your room is one code away.</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-fuchsia-50/80">
              Create a private room, send the code to the one person you want beside you, and let the night begin.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <button className="btn bg-white text-violet-900 hover:bg-fuchsia-50" onClick={() => setCreateOpen(true)}>
                Create a Room
              </button>
              <button className="btn border-white/30 bg-white/10 text-white hover:bg-white/20" onClick={() => setJoinOpen(true)}>
                Join a Room
              </button>
            </div>
          </div>
        </div>
      </Section>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create your private room">
        <div className="space-y-4">
          <ProfileForm submitLabel="Create room" loading={loading} onSubmit={doCreate}>
            <div>
              <span className="mb-2 block text-sm font-semibold">Room theme</span>
              <RoomThemePicker value={theme} onChange={setTheme} />
            </div>
            {error && <p className="rounded-xl bg-rose-500/10 px-3 py-2 text-xs text-rose-300">{error}</p>}
          </ProfileForm>
        </div>
      </Modal>

      <Modal open={joinOpen} onClose={() => setJoinOpen(false)} title="Join a room">
        <ProfileForm submitLabel="Join room" loading={loading} onSubmit={doJoin}>
          <div>
            <label htmlFor="room-code" className="mb-2 block text-sm font-semibold">Room code</label>
            <input
              id="room-code"
              className="field text-center font-mono text-xl font-bold"
              style={{ letterSpacing: "0.3em" }}
              placeholder="C8K29P"
              value={code}
              maxLength={6}
              onChange={(event) => setCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
            />
            <p className="mt-1 text-[11px] text-muted">Ask your partner for the 6-character code.</p>
          </div>
          {error && <p className="rounded-xl bg-rose-500/10 px-3 py-2 text-xs text-rose-300">{error}</p>}
        </ProfileForm>
      </Modal>

      {loading && (
        <div className="pointer-events-none fixed inset-0 z-[60] grid place-items-center bg-black/30 backdrop-blur-sm">
          <div className="card flex items-center gap-3 px-5 py-3 text-sm">
            <Loader2 className="h-4 w-4 animate-spin" /> Creating your world…
          </div>
        </div>
      )}
    </div>
  );
}
