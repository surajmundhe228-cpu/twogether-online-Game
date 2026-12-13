import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Search, Sparkles } from "lucide-react";
import { Section } from "../components/SiteLayout";
import { GameCard } from "../components/GameCard";
import { AgeGate } from "../components/AgeGate";
import { useRoom } from "../context/RoomContext";
import { CATEGORIES, GAMES, gamesByCategory, type CategoryId, type GameMeta } from "../lib/catalog";
import { adultOk, getCustomCards, setAdultOk } from "../lib/session";
import { toast } from "../components/Toaster";
import { playSound } from "../lib/sound";

export default function Games() {
  const navigate = useNavigate();
  const { room, startGame, setConsent } = useRoom();
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [unlocked, setUnlocked] = useState(adultOk());
  const [gateOpen, setGateOpen] = useState(false);
  const [query, setQuery] = useState("");

  const partner = room ? room.players[room.you === "A" ? "B" : "A"] : null;

  const list = useMemo(() => {
    const base = category === "all" ? GAMES : gamesByCategory(category);
    if (!query.trim()) return base;
    const q = query.toLowerCase();
    return base.filter((g) => `${g.name} ${g.description} ${g.tagline}`.toLowerCase().includes(q));
  }, [category, query]);

  const play = async (game: GameMeta) => {
    if (!room) {
      toast("Create or join a room first, then start this game.", "info");
      navigate("/create");
      return;
    }
    if (!partner) {
      toast("Wait for your partner to join the room.", "info");
      return;
    }
    if (!partner.connected) {
      toast("Your partner is offline right now.", "error");
      return;
    }
    if (game.spicy) {
      if (!unlocked) {
        setGateOpen(true);
        return;
      }
      await setConsent(true);
    }
    playSound("click");
    const custom = getCustomCards().map((c) => c.text);
    const res = await startGame(game.id, { customCards: custom });
    if (res.ok) navigate(`/room/${room.code}`);
  };

  const selectCategory = (id: CategoryId | "all") => {
    if (id === "spicy" && !unlocked) {
      setGateOpen(true);
      return;
    }
    setCategory(id);
  };

  return (
    <div>
      <Section className="pt-12">
        <p className="eyebrow">Games library</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold sm:text-5xl">
          {GAMES.length} ways to spend the night
        </h1>
        <p className="mt-3 max-w-2xl text-muted">
          Fast classics, deep conversations, silly challenges and an adults-only corner. Every game runs live between
          two players in the same private room.
        </p>

        {room && (
          <div className="card mt-5 flex flex-wrap items-center justify-between gap-3 p-3">
            <p className="text-sm">
              <span className="text-muted">You are in room</span>{" "}
              <span className="font-mono font-bold tracking-widest">{room.code}</span>
              {partner ? <span className="text-muted"> with {partner.nickname}</span> : <span className="text-muted"> — waiting for a partner</span>}
            </p>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/room/${room.code}`)}>
              Open room
            </button>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
            <button
              onClick={() => selectCategory("all")}
              className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                category === "all" ? "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white" : "border border-[color:var(--border)] text-muted hover:text-[color:var(--text)]"
              }`}
            >
              All games
            </button>
            {CATEGORIES.map((item) => (
              <button
                key={item.id}
                onClick={() => selectCategory(item.id)}
                className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                  category === item.id ? "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white" : "border border-[color:var(--border)] text-muted hover:text-[color:var(--text)]"
                }`}
              >
                {item.id === "spicy" && <Lock className="mr-1 inline h-3 w-3" />}
                {item.label}
              </button>
            ))}
          </div>
          <div className="relative sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              className="field py-2.5 pl-9 text-sm"
              placeholder="Search games"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search games"
            />
          </div>
        </div>
      </Section>

      <Section className="py-8">
        {category === "spicy" && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm">
            <p>
              <Lock className="mr-2 inline h-4 w-4 text-rose-300" />
              18+ area. Both players must confirm they are adults before a game starts.
            </p>
            <button className="btn btn-secondary btn-sm" onClick={() => setGateOpen(true)}>
              Age information
            </button>
          </div>
        )}
        {query && <p className="mb-4 text-sm text-muted">{list.length} result{list.length === 1 ? "" : "s"} for “{query}”</p>}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((game) => (
            <GameCard key={game.id} game={game} onPlay={play} />
          ))}
        </div>
        {list.length === 0 && (
          <div className="card p-10 text-center">
            <Sparkles className="mx-auto mb-2 h-6 w-6 text-fuchsia-300" />
            <p className="font-semibold">No games match that search.</p>
            <button className="btn btn-secondary btn-sm mt-3" onClick={() => { setQuery(""); setCategory("all"); }}>
              Show all games
            </button>
          </div>
        )}
      </Section>

      <AgeGate
        open={gateOpen}
        onClose={() => setGateOpen(false)}
        onConfirm={() => {
          setAdultOk(true);
          setUnlocked(true);
          setCategory("spicy");
          toast("18+ area unlocked for this browser session.", "success");
        }}
      />
    </div>
  );
}
