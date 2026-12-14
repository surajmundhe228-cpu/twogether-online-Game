import { useEffect, useRef, useState } from "react";
import { useRoom } from "../context/RoomContext";
import { GameResult } from "./GameResult";
import type { Slot } from "../types";

const START_SECONDS = 5;

export function MemoryGame({ state }: { state: any }) {
  const { room, sendAction } = useRoom();
  const [draft, setDraft] = useState("");
  const [seconds, setSeconds] = useState(START_SECONDS);
  const readySent = useRef(false);
  if (!room) return null;

  const me: Slot = room.you;
  const names: Record<Slot, string> = {
    A: room.players.A?.nickname ?? "Player 1",
    B: room.players.B?.nickname ?? "Player 2",
  };

  useEffect(() => {
    readySent.current = false;
    setDraft("");
    setSeconds(START_SECONDS);
  }, [state.round]);

  useEffect(() => {
    if (state.phase !== "show") return;
    setSeconds(START_SECONDS);
    const interval = window.setInterval(() => {
      setSeconds((value) => (value > 0 ? value - 1 : 0));
    }, 1000);
    const timeout = window.setTimeout(() => {
      if (!readySent.current) {
        readySent.current = true;
        sendAction({ type: "ready" });
      }
    }, START_SECONDS * 1000);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, [state.phase, state.round, sendAction]);

  const mySubmission = state.submissions?.you ?? state.submissions?.[me] ?? null;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="font-display text-lg font-bold">Memory Challenge</p>
          <p className="text-xs text-muted">
            Round {state.round} of {state.totalRounds} · scores {state.scores.A}–{state.scores.B}
          </p>
        </div>
        <div className="flex gap-2">
          <span className="chip">{names.A} {state.scores.A}</span>
          <span className="chip">{names.B} {state.scores.B}</span>
        </div>
      </div>

      <div className="card-soft p-4 sm:p-6">
        {state.phase === "show" && (
          <div className="py-6 text-center">
            <p className="mb-1 text-sm font-semibold">Memorise the sequence</p>
            <p className="mb-4 text-xs text-muted">The emojis hide in {seconds} second{seconds === 1 ? "" : "s"}.</p>
            <div className="mx-auto flex max-w-lg flex-wrap items-center justify-center gap-2">
              {(state.sequence ?? []).map((emoji: string, index: number) => (
                <span key={index} className="grid h-14 w-14 place-items-center rounded-2xl bg-[color:var(--panel-soft)] text-3xl ring-1 ring-[color:var(--border)]">
                  {emoji}
                </span>
              ))}
            </div>
            <button
              className="btn btn-secondary mt-5"
              disabled={state.yourReady}
              onClick={() => {
                if (!readySent.current) {
                  readySent.current = true;
                  sendAction({ type: "ready" });
                }
              }}
            >
              {state.yourReady ? "Ready — waiting for partner" : "I'm ready"}
            </button>
          </div>
        )}

        {state.phase === "recall" && (
          <div>
            <p className="mb-3 text-sm">Type the emojis in order. No spaces needed.</p>
            <div className="flex gap-2">
              <input
                className="field text-lg"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="🍓🌙🐙⭐"
                maxLength={80}
                disabled={Boolean(mySubmission)}
                aria-label="Your recalled sequence"
              />
              <button
                className="btn btn-primary shrink-0"
                disabled={!draft.trim() || Boolean(mySubmission)}
                onClick={() => sendAction({ type: "submit", payload: { value: draft.trim() } })}
              >
                Submit
              </button>
            </div>
            <p className="mt-2 text-xs text-muted">
              {mySubmission ? "Answer sent. Waiting for your partner." : "Only you can see your answer until both are in."}
            </p>
          </div>
        )}

        {(state.phase === "result" || state.phase === "over") && (
          <div>
            <p className="mb-2 text-sm font-semibold">The sequence was</p>
            <div className="mb-4 flex flex-wrap gap-1.5 text-3xl">
              {(state.sequence ?? []).map((emoji: string, index: number) => (
                <span key={index}>{emoji}</span>
              ))}
            </div>
            <div className="space-y-2">
              {(["A", "B"] as Slot[]).map((slot) => {
                const value = state.submissions?.[slot] ?? (slot === me ? mySubmission : null);
                const correct = value && (state.sequence ?? []).join("") === String(value).replace(/\s+/g, "");
                return (
                  <div key={slot} className="flex items-center justify-between rounded-xl bg-[color:var(--panel-soft)] px-3 py-2 text-sm">
                    <span>{names[slot]}{slot === me ? " (you)" : ""}</span>
                    <span className={correct ? "text-emerald-300" : "text-muted"}>{value || "—"} {correct ? "✓" : ""}</span>
                  </div>
                );
              })}
            </div>
            {!state.finished && (
              <button className="btn btn-primary mt-4" onClick={() => sendAction({ type: "next" })}>
                Next round
              </button>
            )}
          </div>
        )}
      </div>

      {state.finished && <GameResult winner={state.winner} roundScores={state.scores} note="Exact sequences only. Scores are checked by the server." />}
    </div>
  );
}
