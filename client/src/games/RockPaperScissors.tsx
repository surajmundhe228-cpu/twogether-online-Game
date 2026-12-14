import { motion } from "framer-motion";
import { useRoom } from "../context/RoomContext";
import { GameResult } from "./GameResult";
import type { Slot } from "../types";

const OPTIONS = [
  { id: "rock", label: "Rock" },
  { id: "paper", label: "Paper" },
  { id: "scissors", label: "Scissors" },
];

function HandGlyph({ kind, className = "" }: { kind?: string | null; className?: string }) {
  if (kind === "rock") {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden>
        <path
          d="M20 52c-6-3-9-9-9-15 0-4 1-8 3-11l6-8c2-3 6-3 8-1l2 3 1-6c0-3 4-4 6-2l2 4 2-4c1-2 5-2 6 1l1 5 3-3c2-2 5 0 5 3l-1 16c0 9-8 17-18 18-4 1-10 1-17 0z"
          fill="url(#rockGrad)"
          stroke="rgba(255,255,255,0.25)"
          strokeWidth="1.5"
        />
        <path d="M24 30v10M34 27v13M43 29v11" stroke="rgba(0,0,0,0.25)" strokeWidth="2" strokeLinecap="round" />
        <defs>
          <linearGradient id="rockGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#c3b0ff" />
            <stop offset="1" stopColor="#7c4dff" />
          </linearGradient>
        </defs>
      </svg>
    );
  }
  if (kind === "paper") {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden>
        <path
          d="M22 54c-4-5-6-11-6-17V22c0-3 4-4 6-2v9-13c0-3 4-4 6-2v14-16c0-3 4-4 6-2v18-14c0-3 4-4 6-2v16l3-6c2-3 6-1 6 2l-2 16c-1 9-8 16-17 17-3 0-6-1-8-3z"
          fill="url(#paperGrad)"
          stroke="rgba(255,255,255,0.25)"
          strokeWidth="1.5"
        />
        <path d="M28 24v14M36 22v16M44 24v14" stroke="rgba(0,0,0,0.2)" strokeWidth="2" strokeLinecap="round" />
        <defs>
          <linearGradient id="paperGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffd0ec" />
            <stop offset="1" stopColor="#ff6fb6" />
          </linearGradient>
        </defs>
      </svg>
    );
  }
  if (kind === "scissors") {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden>
        <path d="M26 22l-6 16c-2 5 1 9 5 9s7-4 6-9l-5-16z" fill="url(#scGrad)" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
        <path d="M38 22l6 16c2 5-1 9-5 9s-7-4-6-9l5-16z" fill="url(#scGrad)" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
        <circle cx="26" cy="50" r="5" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
        <circle cx="38" cy="50" r="5" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
        <defs>
          <linearGradient id="scGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#b8fff2" />
            <stop offset="1" stopColor="#4fd6bd" />
          </linearGradient>
        </defs>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <circle cx="32" cy="32" r="20" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" strokeDasharray="3 4" />
      <path d="M32 24v16M24 32h16" stroke="rgba(255,255,255,0.4)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function RockPaperScissors({ state }: { state: any }) {
  const { room, sendAction } = useRoom();
  if (!room) return null;

  const myPick = state.yourPick as string | null;
  const picks = state.picks as Record<Slot, string> | null;
  const partner = room.players[room.you === "A" ? "B" : "A"];
  const name = (slot: Slot) => room.players[slot]?.nickname ?? (slot === room.you ? "You" : "Partner");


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
            <span className="grid h-12 w-12 place-items-center rounded-xl border border-[color:var(--border)] bg-black/20">
              <HandGlyph
                kind={state.revealed ? picks?.[slot] : slot === room.you && myPick ? "hidden" : null}
                className="h-8 w-8"
              />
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
            <HandGlyph kind={option.id} className="h-12 w-12 sm:h-14 sm:w-14" />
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
