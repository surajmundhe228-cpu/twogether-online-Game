import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Crown, Flame } from "lucide-react";
import { useRoom } from "../context/RoomContext";
import { GameRenderer } from "../games/GameRenderer";
import { GAME_MAP } from "../lib/catalog";
import { Confetti } from "./Confetti";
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

  return (
    <div>
      <Confetti trigger={celebration} />
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button className="btn btn-secondary btn-sm" onClick={() => void exitGame()} aria-label="Back to room">
            <ArrowLeft className="h-4 w-4" /> Room
          </button>
          <div>
            <p className="flex items-center gap-1.5 font-display text-lg font-bold leading-tight">
              <span aria-hidden>{meta?.emoji}</span> {meta?.name ?? room.game.id}
              {meta?.spicy && (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-600/90 px-2 py-0.5 text-[9px] font-bold uppercase text-white">
                  <Flame className="h-2.5 w-2.5" /> 18+
                </span>
              )}
            </p>
            <p className="text-[11px] text-muted">
              {partner ? `With ${partner.nickname}` : "Solo preview"} · scores {room.scoreboard.A}–{room.scoreboard.B}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-full border border-[color:var(--border)] bg-[color:var(--panel-soft)] px-2 py-1 text-[11px]">
            <span>{room.players[room.you]?.emoji}</span>
            <span className="font-semibold">{room.players[room.you]?.nickname ?? "You"}</span>
          </div>
          {partner && (
            <div className="flex items-center gap-1.5 rounded-full border border-[color:var(--border)] bg-[color:var(--panel-soft)] px-2 py-1 text-[11px]">
              <Crown className="h-3 w-3 text-amber-300" />
              <span className="font-semibold">{partner.nickname}</span>
            </div>
          )}
        </div>
      </div>

      <div className="card p-4 sm:p-6">
        <GameRenderer gameId={room.game.id} state={room.game.state} />
      </div>
    </div>
  );
}
