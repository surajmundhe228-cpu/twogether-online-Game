import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Crown, Flame, Users } from "lucide-react";
import { useRoom } from "../context/RoomContext";
import { GameRenderer } from "../games/GameRenderer";
import { GAME_MAP } from "../lib/catalog";
import { Confetti } from "./Confetti";
import { Avatar } from "./Avatar";
import { playSound, buzz } from "../lib/sound";

export function GameScreen() {
  const { room, exitGame } = useRoom();
  const [celebration, setCelebration] = useState(0);
  const prevFinished = useRef(false);

  useEffect(() => {
    const finished = Boolean(room?.game?.finished);
    if (finished && !prevFinished.current && room?.game?.state) {
      const winner = room.game.state.winner ?? room.game.state.matchWinner ?? room.game.state.result ?? null;
      setCelebration((value) => value + 1);
      if (winner === room.you) {
        playSound("win");
        buzz([30, 60, 30]);
      } else {
        playSound("pop");
      }
    }
    prevFinished.current = finished;
  }, [room?.game?.finished, room?.game?.state, room?.you]);

  if (!room?.game) return null;
  const meta = GAME_MAP[room.game.id];
  const partner = room.players[room.you === "A" ? "B" : "A"];
  const me = room.players[room.you];

  return (
    <div>
      <Confetti trigger={celebration} />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[color:var(--border)] bg-[color:var(--panel-soft)] text-muted transition hover:text-[color:var(--text)]"
            onClick={() => void exitGame()}
            aria-label="Back to room"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          {meta && (
            <span className="art-frame hidden h-11 w-11 shrink-0 rounded-xl border border-[color:var(--border)] sm:block">
              <img src={meta.art} alt="" loading="lazy" decoding="async" />
            </span>
          )}
          <div className="min-w-0">
            <p className="flex items-center gap-2 truncate font-display text-lg font-bold leading-tight">
              {meta?.name ?? room.game.id}
              {meta?.spicy && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-600/90 px-2 py-0.5 text-[9px] font-bold uppercase text-white">
                  <Flame className="h-2.5 w-2.5" /> 18+
                </span>
              )}
            </p>
            <p className="truncate text-[11px] text-muted">
              {partner ? `With ${partner.nickname}` : "Solo preview"} · score {room.scoreboard.A}–{room.scoreboard.B}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--panel-soft)] px-1.5 py-1 pr-3">
            <Avatar avatar={me?.avatar ?? "cat"} color={me?.color} size="xs" />
            <span className="max-w-[8rem] truncate text-[11px] font-semibold">{me?.nickname ?? "You"}</span>
            <span className="font-display text-xs font-bold text-[color:var(--lavender)]">{room.scoreboard[room.you]}</span>
          </div>
          {partner && (
            <div className="flex items-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--panel-soft)] px-1.5 py-1 pr-3">
              <Avatar avatar={partner.avatar} color={partner.color} size="xs" />
              <span className="hidden max-w-[7rem] truncate text-[11px] font-semibold sm:inline">{partner.nickname}</span>
              <Crown className="h-3 w-3 shrink-0 text-amber-300" />
            </div>
          )}
        </div>
      </div>

      <div className="card relative overflow-hidden p-4 sm:p-6">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[color:var(--border-strong)] to-transparent" />
        <GameRenderer gameId={room.game.id} state={room.game.state} />
      </div>

      <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted">
        <Users className="h-3.5 w-3.5" /> Live game · every move is checked by the server
      </p>
    </div>
  );
}
