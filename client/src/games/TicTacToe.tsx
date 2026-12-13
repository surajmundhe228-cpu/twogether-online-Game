import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { useRoom } from "../context/RoomContext";
import { GameResult } from "./GameResult";
import type { Slot } from "../types";

export function TicTacToe({ state }: { state: any }) {
  const { room, sendAction, restartGame } = useRoom();
  if (!room) return null;
  const board: (Slot | null)[] = state.board;
  const myTurn = state.turn === room.you && !state.finished;
  const partner = room.players[room.you === "A" ? "B" : "A"];
  const myName = room.players[room.you]?.nickname ?? "You";
  const partnerName = partner?.nickname ?? "Partner";

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="text-sm">
          <p className="font-semibold">
            {state.finished
              ? state.winner === "draw"
                ? "Draw game"
                : state.winner === room.you
                  ? "You won this round"
                  : `${partnerName} won this round`
              : myTurn
                ? "Your turn"
                : `${partnerName}'s turn`}
          </p>
          <p className="text-xs text-muted">
            You are <span className="font-bold text-fuchsia-300">{state.marks?.[room.you]}</span> · Rounds are
            synced live
          </p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => void restartGame()} aria-label="Restart game">
          <RotateCcw className="h-4 w-4" /> Restart
        </button>
      </div>

      <div className="mx-auto grid max-w-sm grid-cols-3 gap-2.5">
        {board.map((cell, index) => {
          const winning = state.line?.includes(index);
          return (
            <button
              key={index}
              onClick={() => sendAction({ type: "place", payload: { index } })}
              disabled={Boolean(cell) || !myTurn}
              aria-label={`Cell ${index + 1}${cell ? `, ${cell === room.you ? myName : partnerName}` : ""}`}
              className={`relative aspect-square rounded-2xl border text-4xl font-extrabold transition sm:text-5xl ${
                winning
                  ? "border-emerald-300/70 bg-emerald-400/15"
                  : "border-[color:var(--border)] bg-[color:var(--panel-soft)] hover:border-fuchsia-400/50"
              } ${!cell && myTurn ? "hover:bg-fuchsia-500/10" : ""}`}
            >
              {cell && (
                <motion.span
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className={cell === "A" ? "text-fuchsia-400" : "text-sky-300"}
                >
                  {state.marks?.[cell] ?? (cell === "A" ? "X" : "O")}
                </motion.span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-center gap-6 text-xs text-muted">
        <span><span className="font-bold text-fuchsia-400">{state.marks?.A}</span> {room.players.A?.nickname}</span>
        <span className="text-white/20">vs</span>
        <span><span className="font-bold text-sky-300">{state.marks?.B}</span> {room.players.B?.nickname}</span>
      </div>

      {state.finished && (
        <GameResult winner={state.winner} note={`${state.moves} move${state.moves === 1 ? "" : "s"} this round`} />
      )}
    </div>
  );
}
