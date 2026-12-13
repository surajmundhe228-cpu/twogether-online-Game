import { motion } from "framer-motion";
import { Clock, Lock, Play, Users } from "lucide-react";
import type { GameMeta } from "../lib/catalog";
import { categoryLabel } from "../lib/catalog";

interface GameCardProps {
  game: GameMeta;
  onPlay: (game: GameMeta) => void;
  compact?: boolean;
}

export function GameCard({ game, onPlay, compact }: GameCardProps) {
  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className="card group flex h-full flex-col overflow-hidden"
    >
      <div className={`relative flex ${compact ? "h-24" : "h-36"} items-center justify-center overflow-hidden bg-gradient-to-br ${game.gradient}`}>
        <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_20%_20%,rgba(255,255,255,.35),transparent_45%),radial-gradient(circle_at_80%_70%,rgba(255,255,255,.2),transparent_40%)]" />
        <div className="absolute left-4 top-4">
          <span className="rounded-full bg-black/25 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">
            {categoryLabel(game.category)}
          </span>
        </div>
        {game.spicy && (
          <div className="absolute right-4 top-4">
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-600/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              <Lock className="h-3 w-3" /> 18+
            </span>
          </div>
        )}
        <motion.span
          aria-hidden
          className={`${compact ? "text-4xl" : "text-6xl"} drop-shadow-lg`}
          animate={{ y: [0, -6, 0], rotate: [0, 3, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        >
          {game.emoji}
        </motion.span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-bold">{game.name}</h3>
        <p className="mt-0.5 text-xs font-semibold text-fuchsia-300">{game.tagline}</p>
        {!compact && <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{game.description}</p>}
        <div className="mt-4 flex items-center gap-3 text-xs text-muted">
          <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" /> 2 players</span>
          <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {game.minutes}</span>
        </div>
        <button
          type="button"
          onClick={() => onPlay(game)}
          className="btn btn-primary mt-4 w-full"
          aria-label={`Play ${game.name}`}
        >
          <Play className="h-4 w-4 fill-current" /> Play Now
        </button>
      </div>
    </motion.article>
  );
}
