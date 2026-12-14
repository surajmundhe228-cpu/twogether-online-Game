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
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      className="group relative flex h-full flex-col overflow-hidden rounded-[6px] border-2 border-[#d7a45a]/35 bg-[#23070c]/85 shadow-[0_5px_0_rgba(0,0,0,0.5)] transition hover:border-[#d7a45a]/80 hover:shadow-[0_6px_0_rgba(0,0,0,0.55),0_0_34px_-10px_rgba(215,164,90,0.55)]"
    >
      <div className={`art-frame ${compact ? "aspect-[2/1]" : "aspect-[16/10]"} w-full`}>
        <img
          src={game.art}
          alt={`${game.name} pixel artwork`}
          loading="lazy"
          decoding="async"
          width={900}
          height={562}
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#160609] via-[#160609]/25 to-transparent" />
        <div className="pointer-events-none absolute inset-0 border-b-2 border-[#d7a45a]/20" />

        <span className="absolute left-2.5 top-2.5 rounded-[3px] border border-[#d7a45a]/50 bg-[#160609]/85 px-2 py-1 font-pixel text-[7px] uppercase leading-none text-[#e8bf83]">
          {categoryLabel(game.category)}
        </span>
        {game.spicy && (
          <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-[3px] bg-[#b51e35] px-2 py-1 font-pixel text-[7px] uppercase leading-none text-[#fdf1de]">
            <Lock className="h-2.5 w-2.5" /> 18+
          </span>
        )}
        <p className="absolute bottom-2.5 left-2.5 right-2.5 font-display text-[10px] font-semibold uppercase tracking-[0.16em] text-[#f6e8d7]/80">
          {game.tagline}
        </p>
      </div>

      <div className="flex flex-1 flex-col p-4 pt-3.5">
        <h3 className="font-display text-lg font-bold leading-tight">{game.name}</h3>
        <p className={`mt-1.5 flex-1 text-[13px] leading-relaxed text-muted ${compact ? "line-clamp-2" : ""}`}>
          {game.description}
        </p>
        <div className="mt-3 flex items-center gap-3 text-[11px] text-muted">
          <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" /> 2 players</span>
          <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {game.minutes}</span>
        </div>
        <button
          type="button"
          onClick={() => onPlay(game)}
          className="btn btn-primary mt-3.5 w-full"
          aria-label={`Play ${game.name}`}
        >
          <Play className="h-4 w-4 fill-current" /> Play Now
        </button>
      </div>
    </motion.article>
  );
}
