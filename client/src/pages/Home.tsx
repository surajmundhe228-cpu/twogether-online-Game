import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  HeartHandshake,
  KeyRound,
  Loader2,
  Lock,
  Play,
  Plus,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { Section } from "../components/SiteLayout";
import { HeroArt } from "../components/HeroArt";
import { HowItWorks } from "../components/HowItWorks";
import { GameCard } from "../components/GameCard";
import { Modal } from "../components/Modal";
import { ProfileForm } from "../components/ProfileForm";
import { RoomThemePicker } from "../components/RoomThemePicker";
import { useRoom } from "../context/RoomContext";
import { CATEGORIES, GAME_MAP, GAMES, gamesByCategory } from "../lib/catalog";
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
const featured = ["tictactoe", "connect4", "chess", "truth-or-dare", "drawguess", "would-you-rather"];
const popular = ["checkers", "chess", "truth-or-dare", "drawguess"];
const CATEGORY_ART: Record<string, string> = {
  classic: GAME_MAP.chess.art,
  couple: GAME_MAP["know-me"].art,
  challenges: GAME_MAP["truth-or-dare"].art,
  romantic: GAME_MAP["date-night"].art,
  spicy: GAME_MAP["spicy-truth-or-dare"].art,
};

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

  const openCreate = () => (room ? navigate(`/room/${room.code}`) : setCreateOpen(true));
  const openJoin = () => (room ? navigate(`/room/${room.code}`) : setJoinOpen(true));

  return (
    <div>
      <Section className="relative pb-8 pt-10 sm:pt-14 lg:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="chip mb-5 inline-flex font-pixel text-[8px] uppercase">
              <Sparkles className="h-3 w-3" /> Private arcade for two
            </span>
            <h1 className="max-w-xl font-display text-[34px] font-extrabold uppercase leading-[1.05] tracking-tight text-glow sm:text-[46px] lg:text-[52px]">
              Your world.
              <br />
              Your person.
              <br />
              <span className="hero-gradient bg-clip-text text-transparent">Your games.</span>
            </h1>
            <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-muted sm:text-lg">
              Create a private room, invite your favourite person and enjoy games, challenges and unforgettable
              moments — no matter the distance.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button className="btn btn-primary text-base uppercase tracking-wider" onClick={openCreate}>
                {room ? <HeartHandshake className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
                {room ? "Back to your room" : "Create a Room"}
              </button>
              <button className="btn btn-secondary text-base uppercase tracking-wider" onClick={openJoin}>
                <KeyRound className="h-5 w-5" /> Join a Room
              </button>
            </div>

            <p className="mt-5 flex items-center gap-2 font-pixel text-[7px] uppercase leading-relaxed text-[#c8a89a] sm:text-[8px]">
              <Lock className="h-3 w-3" /> No login. No downloads. Just two people having fun.
            </p>
          </motion.div>

          <HeroArt />
        </div>
      </Section>

      <Section className="py-14" id="games">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">The games room</p>
            <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-tight sm:text-4xl">
              Pick your next adventure
            </h2>
            <p className="mt-2 max-w-lg text-sm text-muted">
              {GAMES.length} games, and every one opens a real two-player table.
            </p>
          </div>
          <Link to="/games" className="btn btn-secondary btn-sm">
            Explore all {GAMES.length} games <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((id) => (
            <GameCard key={id} game={GAME_MAP[id]} onPlay={() => navigate("/games")} />
          ))}
        </div>
      </Section>

      <Section className="py-6">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Choose a room</p>
            <h2 className="mt-2 font-display text-2xl font-bold uppercase tracking-tight sm:text-3xl">
              Five corners of the arcade
            </h2>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORIES.map((category) => (
            <Link
              key={category.id}
              to={`/games?cat=${category.id}`}
              className="group relative overflow-hidden rounded-[5px] border-2 border-[#d7a45a]/30 bg-[#23070c] transition hover:-translate-y-1 hover:border-[#d7a45a]/70"
            >
              <div className="art-frame aspect-[4/3]">
                <img
                  src={CATEGORY_ART[category.id]}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#160609] via-[#160609]/40 to-transparent" />
              </div>
              <div className="relative -mt-9 p-3">
                <h3 className="font-display text-sm font-bold leading-tight text-[#f6e8d7]">{category.label}</h3>
                <p className="mt-1 text-[11px] leading-snug text-[#c8a89a]">
                  {gamesByCategory(category.id).length} games
                </p>
              </div>
            </Link>
          ))}
        </div>
      </Section>

      <Section className="py-12">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">How it works</p>
            <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-tight sm:text-4xl">
              One code, two chairs
            </h2>
          </div>
          <Link to="/how-it-works" className="hidden text-sm font-semibold text-[#e8bf83] hover:underline sm:inline-flex">
            Read the details <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </div>
        <HowItWorks />
      </Section>

      <Section className="py-12">
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="card p-6 sm:p-7">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="eyebrow">Popular right now</p>
                <h2 className="mt-2 font-display text-2xl font-bold uppercase tracking-tight">Top of the arcade</h2>
              </div>
              <span className="inline-flex items-center gap-1 rounded-[3px] border border-[#d7a45a]/40 px-2 py-1 font-pixel text-[7px] uppercase text-[#d7a45a]">
                <Star className="h-2.5 w-2.5" /> TOP 4
              </span>
            </div>
            <ul className="flex flex-1 flex-col divide-y divide-[#d7a45a]/15">
              {popular.map((id, index) => {
                const game = GAME_MAP[id];
                return (
                  <li key={id}>
                    <Link to={`/games?cat=${game.category}`} className="group flex items-center gap-3 py-3">
                      <span className="w-5 font-pixel text-[9px] text-[#d7a45a]">{index + 1}</span>
                      <span className="art-frame h-12 w-16 shrink-0 rounded-[3px] border border-[#d7a45a]/30">
                        <img src={game.art} alt="" loading="lazy" decoding="async" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-display text-sm font-bold">{game.name}</span>
                        <span className="block truncate text-[11px] text-muted">{game.tagline}</span>
                      </span>
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[3px] border border-[#d7a45a]/30 text-muted transition group-hover:border-[#d7a45a] group-hover:text-[#d7a45a]">
                        <Play className="h-3.5 w-3.5 fill-current" />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="card relative overflow-hidden p-6 sm:p-7">
            <p className="eyebrow">Daily question</p>
            <h2 className="mt-3 font-display text-xl font-bold leading-snug sm:text-2xl">“{dailyQuestion}”</h2>
            <p className="mt-3 text-sm text-muted">Ask it tonight. No points, no timer — just the two of you.</p>
            <button className="btn btn-primary mt-6" onClick={openCreate}>
              Talk about it in a room
            </button>
            <img
              src={GAME_MAP["love-language"].art}
              alt=""
              loading="lazy"
              decoding="async"
              className="pointer-events-none absolute -bottom-10 -right-8 h-36 w-36 rotate-6 rounded-[4px] opacity-20"
            />
          </div>
        </div>
      </Section>

      <Section className="pb-16">
        <div className="relative overflow-hidden rounded-[8px] border-2 border-[#d7a45a]/40">
          <img src="/hero.webp" alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#160609] via-[#160609]/85 to-[#160609]/40" />
          <div className="relative px-6 py-12 sm:px-10 sm:py-14 lg:px-14">
            <p className="font-pixel text-[8px] uppercase tracking-wider text-[#d7a45a]">Two players · one world</p>
            <h2 className="mt-4 max-w-lg font-display text-3xl font-bold uppercase leading-tight text-white sm:text-4xl">
              Two players. One world. Endless memories.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/75">
              Create a private room, send the code to the one person you want beside you, and let the night begin.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button className="btn btn-primary uppercase tracking-wider" onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4" /> Create a Room
              </button>
              <button className="btn btn-secondary uppercase tracking-wider" onClick={() => setJoinOpen(true)}>
                <KeyRound className="h-4 w-4" /> Join a Room
              </button>
            </div>
            <p className="mt-4 flex items-center gap-2 text-[11px] text-white/60">
              <Users className="h-3.5 w-3.5" /> No login. No downloads. Just you two.
            </p>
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
            {error && <p className="rounded-md bg-rose-500/10 px-3 py-2 text-xs text-rose-300">{error}</p>}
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
          {error && <p className="rounded-md bg-rose-500/10 px-3 py-2 text-xs text-rose-300">{error}</p>}
        </ProfileForm>
      </Modal>

      {loading && (
        <div className="pointer-events-none fixed inset-0 z-[60] grid place-items-center bg-black/40 backdrop-blur-sm">
          <div className="card flex items-center gap-3 px-5 py-3 text-sm">
            <Loader2 className="h-4 w-4 animate-spin" /> Setting the table…
          </div>
        </div>
      )}
    </div>
  );
}
