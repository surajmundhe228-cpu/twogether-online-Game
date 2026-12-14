import { Crown, UserPlus, Wifi, WifiOff } from "lucide-react";
import { Avatar } from "./Avatar";
import type { PlayerView } from "../types";

interface PlayerCardProps {
  player: PlayerView | null;
  label: string;
  score?: number;
  highlight?: boolean;
  waiting?: boolean;
}

export function PlayerCard({ player, label, score, highlight, waiting }: PlayerCardProps) {
  return (
    <div
      className={`card flex items-center gap-3 p-3 transition sm:p-4 ${
        highlight ? "ring-1 ring-fuchsia-400/60" : ""
      }`}
    >
      {player ? (
        <Avatar avatar={player.avatar} color={player.color} emoji={player.emoji} size="md" online={player.connected} />
      ) : (
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-dashed border-[color:var(--border-strong)] text-muted">
          <UserPlus className="h-5 w-5" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <p className="truncate text-sm font-semibold sm:text-base">{player?.nickname ?? "Waiting…"}</p>
          {player?.isHost && <Crown className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-label="Room host" />}
        </div>
        <p className="text-[11px] text-muted">
          {player ? (waiting ? label : `${label} · ${player.connected ? "online" : "reconnecting"}`) : "Invite is open"}
        </p>
      </div>
      <div className="text-right">
        {typeof score === "number" && player && (
          <p className="font-display text-lg font-bold leading-none">{score}</p>
        )}
        {player ? (
          player.connected ? (
            <Wifi className="ml-auto mt-1 h-3.5 w-3.5 text-emerald-400" aria-label="Online" />
          ) : (
            <WifiOff className="ml-auto mt-1 h-3.5 w-3.5 text-amber-400" aria-label="Offline" />
          )
        ) : null}
      </div>
    </div>
  );
}
