import { motion } from "framer-motion";
import { useRoom } from "../context/RoomContext";
import { GameResult } from "./GameResult";
import type { Slot } from "../types";

const OPTIONS = [
  { id: "rock", label: "Rock", emoji: "✊" },
  { id: "paper", label: "Paper", emoji: "✋" },
  { id: "scissors", label: "Scissors", emoji: "✌️" },
];

export function RockPaperScissors({ state }: { state: any }) {
  const { room, sendAction } = useRoom();
  if (!room) return null;

  const myPick = state.yourPick as string | null;
  const picks = state.picks as Record<Slot, string> | null;
  const partner = room.players[room.you === "A" ? "B" : "A"];
  const name = (slot: Slot) => room.players[slot]?.nickname ?? (slot === room.you ? "You" : "Partner");
  const emojiFor = (value?: string | null) => OPTIONS.find((o) => o.id === value)?.emoji ?? "❔";

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-display text-lg font-bold">
            Round {state.round} · First to {state.needWins}
          </p>
          <p className="text-xs text-muted">
            Best of {state.bestOf} · {state.scores.A} – {state.scores.B}
          </p>
        </div>
        <span className={`chip ${state.revealed ? "!border-emerald-300/40" : ""}`}>
          {state.revealed ? "Revealed" : myPick ? "Waiting for your partner" : "Pick in secret"}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        {(["A", "B"] as Slot[]).map((slot) => (
          <div
            key={slot}
            className={`col-span-3 flex items-center justify-between rounded-2xl border p-3 sm:col-span-3 ${
              slot === room.you ? "border-fuchsia-400/40 bg-fuchsia-500/10" : "border-[color:var(--border)] bg-[color:var(--panel-soft)]"
            }`}
          >
            <span className="text-sm font-semibold">
              {name(slot)} {slot === room.you && <span className="text-[11px] font-normal text-muted">(you)</span>}
            </span>
            <span className="text-3xl">
              {state.revealed ? emojiFor(picks?.[slot]) : slot === room.you && myPick ? "🙈" : "❔"}
            </span>
          </div>
        ))}
      </div>

      <div className="my-5 grid grid-cols-3 gap-2.5 sm:gap-4">
        {OPTIONS.map((option) => (
          <motion.button
            key={option.id}
            whileTap={{ scale: 0.96 }}
            onClick={() => sendAction({ type: "pick", payload: { value: option.id } })}
            disabled={Boolean(myPick) || state.revealed || state.finished}
            className={`card flex flex-col items-center gap-1 px-2 py-5 transition sm:py-7 ${
              myPick === option.id ? "!border-fuchsia-400 ring-2 ring-fuchsia-400/40" : "hover:!border-fuchsia-400/50"
            } disabled:opacity-60`}
          >
            <span className="text-4xl sm:text-5xl">{option.emoji}</span>
            <span className="text-xs font-semibold sm:text-sm">{option.label}</span>
          </motion.button>
        ))}
      </div>

      <div className="text-center text-sm">
        {state.finished && state.matchWinner ? (
          <p className="font-semibold text-emerald-300">
            {state.matchWinner === room.you ? "You won the match!" : `${partner?.nickname ?? "Partner"} won the match`}
          </p>
        ) : state.revealed ? (
          <p className="font-semibold">
            {state.roundWinner === "draw"
              ? "Same pick — this round is a draw."
              : `${name(state.roundWinner as Slot)} takes the round!`}
          </p>
        ) : (
          <p className="text-muted">Both players pick at the same time. Nobody sees a pick before the reveal.</p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {state.revealed && !state.finished && (
          <button className="btn btn-primary" onClick={() => sendAction({ type: "next" })}>
            Next round
          </button>
        )}
        {!state.finished && !state.revealed && !myPick && (
          <p className="text-xs text-muted">Your pick stays hidden until both players choose.</p>
        )}
      </div>

      {state.finished && <GameResult winner={state.matchWinner} roundScores={state.scores} />}
    </div>
  );
}
