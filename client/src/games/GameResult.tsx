import { motion } from "framer-motion";
import { Crown, Handshake, LayoutGrid, RotateCcw, Home } from "lucide-react";
import { useRoom } from "../context/RoomContext";
import type { Slot } from "../types";

interface GameResultProps {
  winner: Slot | "draw" | null;
  roundScores?: Record<Slot, number>;
  note?: string;
}

export function GameResult({ winner, roundScores, note }: GameResultProps) {
  const { room, restartGame, exitGame } = useRoom();
  if (!room) return null;
  const you = room.you;
  const nameA = room.players.A?.nickname ?? "Player 1";
  const nameB = room.players.B?.nickname ?? "Player 2";
  const names: Record<Slot, string> = { A: nameA, B: nameB };
  const won = winner === you;
  const draw = winner === "draw" || winner === null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="card-soft mt-5 p-6 text-center"
      role="status"
      aria-live="polite"
    >
      <motion.div
        animate={draw ? { rotate: [0, -6, 6, 0] } : { y: [0, -6, 0] }}
        transition={{ duration: 2.2, repeat: Infinity }}
        className={`mx-auto mb-3 grid h-16 w-16 place-items-center rounded-full ${
          draw ? "bg-sky-500/20 text-sky-300" : won ? "bg-amber-400/20 text-amber-300" : "bg-fuchsia-500/20 text-fuchsia-300"
        }`}
      >
        {draw ? <Handshake className="h-8 w-8" /> : <Crown className="h-8 w-8" />}
      </motion.div>
      <h3 className="font-display text-2xl font-extrabold">
        {draw ? "It's a draw" : won ? "You win!" : `${names[winner as Slot]} wins`}
      </h3>
      {note && <p className="mt-1 text-sm text-muted">{note}</p>}

      {roundScores && (
        <div className="mx-auto mt-4 flex max-w-xs items-center justify-center gap-3">
          {(["A", "B"] as Slot[]).map((slot) => (
            <div key={slot} className="flex-1 rounded-xl bg-[color:var(--panel-soft)] px-3 py-2">
              <p className="truncate text-[11px] text-muted">{names[slot]}</p>
              <p className="font-display text-xl font-bold">{roundScores[slot]}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
        <button className="btn btn-primary" onClick={() => void restartGame()}>
          <RotateCcw className="h-4 w-4" /> Play again
        </button>
        <button className="btn btn-secondary" onClick={() => void exitGame()}>
          <LayoutGrid className="h-4 w-4" /> Choose another game
        </button>
        <button className="btn btn-ghost" onClick={() => void exitGame()}>
          <Home className="h-4 w-4" /> Back to room
        </button>
      </div>
    </motion.div>
  );
}
