import { RotateCcw } from "lucide-react";
import { motion } from "framer-motion";
import { useRoom } from "../context/RoomContext";
import { GameResult } from "./GameResult";
import type { Slot } from "../types";

const ROWS = 6;
const COLS = 7;

const DISC = {
  A: "bg-gradient-to-br from-fuchsia-400 to-rose-600",
  B: "bg-gradient-to-br from-amber-300 to-orange-500",
} as const;

export function ConnectFour({ state }: { state: any }) {
  const { room, sendAction, restartGame } = useRoom();
  if (!room) return null;
  const board: Slot[][] = state.board;
  const myTurn = state.turn === room.you && !state.finished;
  const partner = room.players[room.you === "A" ? "B" : "A"];

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="text-sm">
          <p className="font-semibold">
            {state.finished
              ? state.winner === "draw"
                ? "Board full — draw"
                : state.winner === room.you
                  ? "You connected four!"
                  : `${partner?.nickname ?? "Partner"} connected four`
              : myTurn
                ? "Your turn — pick a column"
                : `${partner?.nickname ?? "Partner"}'s turn`}
          </p>
          <p className="text-xs text-muted">Line up four discs in any direction.</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => void restartGame()}>
          <RotateCcw className="h-4 w-4" /> Restart
        </button>
      </div>

      <div className="mx-auto max-w-md">
        <div className="mb-1.5 grid grid-cols-7 gap-1 px-1.5">
          {Array.from({ length: COLS }).map((_, col) => (
            <button
              key={col}
              onClick={() => sendAction({ type: "drop", payload: { col } })}
              disabled={!myTurn || board[col].length >= ROWS}
              className="rounded-lg py-1 text-xs text-white/40 transition hover:bg-fuchsia-500/20 hover:text-fuchsia-200 disabled:opacity-20 sm:py-1.5"
              aria-label={`Drop disc in column ${col + 1}`}
            >
              ▼
            </button>
          ))}
        </div>

        <div className="rounded-3xl border border-[color:var(--border-strong)] bg-[#160b2b] p-1.5 shadow-soft sm:p-2">
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: COLS }).map((_, col) => (
              <div key={col} className="grid grid-rows-6 gap-1.5">
                {Array.from({ length: ROWS }).map((_, rowFromTop) => {
                  const row = ROWS - 1 - rowFromTop;
                  const slot = board[col][row] as Slot | undefined;
                  const winning = state.line?.includes(col * 10 + row);
                  return (
                    <div
                      key={row}
                      className={`relative aspect-square rounded-full border border-white/5 ${
                        winning ? "ring-2 ring-emerald-300" : ""
                      } bg-[#0d061c]`}
                    >
                      {slot && (
                        <motion.span
                          initial={{ y: -16, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          className={`absolute inset-[8%] rounded-full ${DISC[slot]} shadow-inner`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-center gap-5 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className={`h-3 w-3 rounded-full ${DISC.A}`} /> {room.players.A?.nickname}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className={`h-3 w-3 rounded-full ${DISC.B}`} /> {room.players.B?.nickname}
          </span>
        </div>
      </div>

      {state.finished && <GameResult winner={state.winner} note={`${state.moves} discs placed`} />}
    </div>
  );
}
