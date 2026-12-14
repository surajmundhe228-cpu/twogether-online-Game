import { useEffect, useState } from "react";
import { Plus, SkipForward, Check, Sparkles } from "lucide-react";
import { useRoom } from "../context/RoomContext";
import { GameResult } from "./GameResult";
import type { Slot } from "../types";

export function PromptGame({ state }: { state: any }) {
  const { room, sendAction, restartGame } = useRoom();
  const [draft, setDraft] = useState("");
  const [custom, setCustom] = useState("");
  const [showCustom, setShowCustom] = useState(false);
  if (!room) return null;

  const me: Slot = room.you;
  const card = state.card;
  const mode: string = state.mode;
  const reveal: boolean = state.reveal;
  const names: Record<Slot, string> = state.names;
  const partner = room.players[me === "A" ? "B" : "A"];
  const answered = state.yourAnswer !== null && state.yourAnswer !== undefined;
  const isTurn = mode === "turn";
  const isGuesser = mode === "guess" && state.guesser === me;
  const isTarget = mode === "guess" && state.target === me;

  useEffect(() => {
    setDraft("");
  }, [state.round]);

  const submitAnswer = (value: unknown) => {
    sendAction({ type: "answer", payload: { value } });
  };

  const progress = Math.min(100, Math.round(((state.round - 1) / Math.max(1, state.total)) * 100));

  const answerLabel = (slot: Slot) => {
    const value = state.answers?.[slot];
    if (value === null || value === undefined) return "No answer";
    if (mode === "choice") return card?.options?.[Number(value)] ?? "—";
    if (mode === "vote") return names[value as Slot] ?? "—";
    return String(value);
  };

  const myChoice = state.yourAnswer;

  return (
    <div>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-lg font-bold">{state.title}</p>
          <p className="text-xs text-muted">
            Card {state.round} of {state.total} · {state.scoring === "match" ? "Match answers for points" : state.scoring === "correct" ? "Correct answers score" : mode === "turn" ? "Done cards score" : "Just for fun"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="chip">{names.A} {state.scores.A}</span>
          <span className="chip">{names.B} {state.scores.B}</span>
        </div>
      </div>

      <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-[color:var(--border)]">
        <div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-pink-400 transition-all" style={{ width: `${progress}%` }} />
      </div>

      <div className="card-soft relative overflow-hidden p-5 sm:p-7">
        <Sparkles className="absolute right-4 top-4 h-5 w-5 text-fuchsia-300/50" aria-hidden />
        <p className="font-display text-xl font-bold leading-snug sm:text-2xl">{card?.text}</p>
        {mode === "guess" && !reveal && (
          <p className="mt-2 text-xs text-muted">
            {isTarget ? "Answer honestly — your partner has to guess it." : `Guess what ${names[state.target as Slot]} would answer.`}
          </p>
        )}

        <div className="mt-5">
          {isTurn ? (
            <div>
              <p className="mb-3 text-sm text-muted">
                {state.turn === me
                  ? "Your turn. Do it, or skip if you prefer."
                  : `${names[state.turn as Slot]} has the card.`}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  className="btn btn-primary"
                  disabled={state.turn !== me}
                  onClick={() => {
                    sendAction({ type: "done" });
                  }}
                >
                  <Check className="h-4 w-4" /> Done (+1)
                </button>
                <button
                  className="btn btn-secondary"
                  disabled={state.turn !== me}
                  onClick={() => sendAction({ type: "skip" })}
                >
                  <SkipForward className="h-4 w-4" /> Skip
                </button>
              </div>
            </div>
          ) : reveal ? (
            <div className="space-y-2">
              {(["A", "B"] as Slot[]).map((slot) => {
                const value = state.answers?.[slot];
                const correct = mode === "choice" && typeof card?.correct === "number" && value === card.correct;
                return (
                  <div
                    key={slot}
                    className={`rounded-2xl border p-3 text-sm ${
                      slot === me ? "border-fuchsia-400/40 bg-fuchsia-500/10" : "border-[color:var(--border)] bg-[color:var(--panel-soft)]"
                    }`}
                  >
                    <p className="mb-1 flex items-center justify-between text-[11px] text-muted">
                      <span>{names[slot]}{slot === me ? " (you)" : ""}</span>
                      {correct && <span className="font-bold text-emerald-300">Correct</span>}
                    </p>
                    <p className="whitespace-pre-wrap break-words">{answerLabel(slot)}</p>
                  </div>
                );
              })}
              {(state.answers?.skipped || (state.answers?.A === null && state.answers?.B === null)) && (
                <p className="text-center text-xs text-muted">This card was skipped. Nothing is scored.</p>
              )}
              {mode === "choice" && typeof card?.correct === "number" && <p className="text-[11px] text-muted">Both players see the correct option. Answers stay in this room.</p>}
              {!state.finished && (
                <button className="btn btn-primary mt-2" onClick={() => sendAction({ type: "next" })}>
                  Next card
                </button>
              )}
            </div>
          ) : mode === "choice" ? (
            <div className="grid gap-2">
              {(card?.options ?? []).map((option: string, index: number) => (
                <button
                  key={option}
                  className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm transition ${
                    myChoice === index
                      ? "border-fuchsia-400 bg-fuchsia-500/15"
                      : "border-[color:var(--border)] bg-[color:var(--panel-soft)] hover:border-fuchsia-400/50"
                  }`}
                  disabled={answered || state.finished}
                  onClick={() => submitAnswer(index)}
                >
                  <span>{option}</span>
                  {myChoice === index && <span className="text-xs font-bold text-fuchsia-300">Your pick</span>}
                </button>
              ))}
            </div>
          ) : mode === "vote" ? (
            <div className="grid gap-2 sm:grid-cols-2">
              {(["A", "B"] as Slot[]).map((slot) => (
                <button
                  key={slot}
                  className={`rounded-2xl border px-4 py-4 text-sm font-semibold transition ${
                    myChoice === slot
                      ? "border-fuchsia-400 bg-fuchsia-500/15"
                      : "border-[color:var(--border)] bg-[color:var(--panel-soft)] hover:border-fuchsia-400/50"
                  }`}
                  disabled={answered || state.finished}
                  onClick={() => submitAnswer(slot)}
                >
                  {names[slot]} {slot === me ? "(you)" : ""}
                </button>
              ))}
            </div>
          ) : (
            <div>
              <textarea
                className="field min-h-24 resize-none"
                placeholder={isGuesser ? "Your guess…" : "Your answer…"}
                value={draft}
                maxLength={280}
                onChange={(event) => setDraft(event.target.value)}
                disabled={answered || state.finished}
              />
              <button
                className="btn btn-primary mt-2"
                disabled={answered || !draft.trim() || state.finished}
                onClick={() => submitAnswer(draft.trim())}
              >
                Send answer
              </button>
            </div>
          )}

          {!reveal && !isTurn && (
            <div className="mt-3 flex items-center justify-between gap-2">
              <p className="text-[11px] text-muted">
                {answered
                  ? state.partnerAnswered
                    ? "Both answers are in…"
                    : "Waiting for your partner."
                  : state.partnerAnswered
                    ? "Your partner answered. Your turn."
                    : "Answer at your own pace."}
              </p>
              <button className="btn btn-ghost btn-sm" onClick={() => sendAction({ type: "skip-round" })}>
                <SkipForward className="h-3.5 w-3.5" /> Skip card
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <button className="btn btn-ghost btn-sm" onClick={() => setShowCustom((v) => !v)}>
          <Plus className="h-4 w-4" /> Add a custom card
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => void restartGame()}>
          Restart game
        </button>
      </div>

      {showCustom && (
        <div className="mt-2 flex gap-2">
          <input
            className="field"
            placeholder="Write your own prompt…"
            value={custom}
            maxLength={160}
            onChange={(event) => setCustom(event.target.value)}
            aria-label="Custom card text"
          />
          <button
            className="btn btn-secondary btn-sm shrink-0"
            disabled={custom.trim().length < 4}
            onClick={() => {
              sendAction({ type: "add-card", payload: { text: custom.trim() } });
              setCustom("");
              setShowCustom(false);
            }}
          >
            Add
          </button>
        </div>
      )}

      {partner && <p className="mt-3 text-center text-[11px] text-muted">Playing with {partner.nickname} · both of you can skip any card.</p>}

      {state.finished && <GameResult winner={state.winner} roundScores={state.scores} note="Scores are calculated on the server." />}
    </div>
  );
}
