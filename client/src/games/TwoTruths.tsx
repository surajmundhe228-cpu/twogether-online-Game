import { useEffect, useState } from "react";
import { Check, Sparkles } from "lucide-react";
import { useRoom } from "../context/RoomContext";
import { GameResult } from "./GameResult";
import type { Slot } from "../types";

const EMPTY = ["", "", ""];

export function TwoTruths({ state }: { state: any }) {
  const { room, sendAction } = useRoom();
  const [statements, setStatements] = useState<string[]>(EMPTY);
  const [lieIndex, setLieIndex] = useState(0);
  const [guess, setGuess] = useState<number | null>(null);
  if (!room) return null;

  const me: Slot = room.you;
  const names: Record<Slot, string> = {
    A: room.players.A?.nickname ?? "Player 1",
    B: room.players.B?.nickname ?? "Player 2",
  };

  useEffect(() => {
    setStatements(EMPTY);
    setLieIndex(0);
    setGuess(null);
  }, [state.round]);

  const submit = () => {
    if (statements.some((s) => s.trim().length < 2)) return;
    sendAction({ type: "submit", payload: { statements: statements.map((s) => s.trim()), lieIndex } });
  };

  return (
    <div>
      <div className="mb-4">
        <p className="font-display text-lg font-bold">Two Truths and a Lie</p>
        <p className="text-xs text-muted">
          Round {state.round} of {state.totalRounds} · {names.A} {state.scores.A} – {state.scores.B} {names.B}
        </p>
      </div>

      <div className="card-soft p-4 sm:p-6">
        {state.phase === "submit" && (
          <div>
            <p className="mb-3 text-sm">
              {state.youSubmit ? "Write three statements about yourself and mark the lie." : `${names[state.submitter as Slot]} is writing three statements…`}
            </p>
            {state.youSubmit ? (
              <div className="space-y-2">
                {statements.map((statement, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <button
                      onClick={() => setLieIndex(index)}
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border text-xs font-bold ${
                        lieIndex === index ? "border-rose-400 bg-rose-500/25 text-rose-200" : "border-[color:var(--border)] text-muted"
                      }`}
                      aria-label={`Mark statement ${index + 1} as the lie`}
                    >
                      {lieIndex === index ? "Lie" : index + 1}
                    </button>
                    <input
                      className="field"
                      placeholder={`Statement ${index + 1}`}
                      value={statement}
                      maxLength={120}
                      onChange={(event) => {
                        const next = [...statements];
                        next[index] = event.target.value;
                        setStatements(next);
                      }}
                    />
                  </div>
                ))}
                <p className="text-[11px] text-muted">The red button marks your lie. Your partner sees your statements but not the answer.</p>
                <button
                  className="btn btn-primary"
                  disabled={statements.some((s) => s.trim().length < 2)}
                  onClick={submit}
                >
                  <Check className="h-4 w-4" /> Lock in statements
                </button>
              </div>
            ) : (
              <div className="py-8 text-center text-sm text-muted">
                <Sparkles className="mx-auto mb-2 h-6 w-6 text-fuchsia-300" />
                Think of two true facts and one good lie.
              </div>
            )}
          </div>
        )}

        {(state.phase === "guess" || state.phase === "reveal") && (
          <div>
            <p className="mb-3 text-sm">
              {state.youSubmit
                ? `${names[me === "A" ? "B" : "A"]} is choosing the lie…` 
                : "Which one is the lie?"}
            </p>
            <div className="space-y-2">
              {(state.statements ?? []).map((statement: string, index: number) => {
                const isLie = state.phase === "reveal" && state.lieIndex === index;
                const isGuess = state.guesses?.[state.submitter === "A" ? "B" : "A"] === index;
                const disabled = state.phase === "reveal" || state.youSubmit;
                return (
                  <button
                    key={index}
                    disabled={disabled}
                    onClick={() => {
                      setGuess(index);
                      sendAction({ type: "guess", payload: { index } });
                    }}
                    className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm transition ${
                      isLie
                        ? "border-rose-400/60 bg-rose-500/15"
                        : isGuess
                          ? "border-fuchsia-400 bg-fuchsia-500/10"
                          : "border-[color:var(--border)] bg-[color:var(--panel-soft)] hover:border-fuchsia-400/50"
                    } disabled:cursor-default`}
                  >
                    <span>{statement}</span>
                    {isLie && <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-rose-300">The lie</span>}
                    {isGuess && !isLie && <span className="shrink-0 text-[10px] text-fuchsia-300">Your guess</span>}
                  </button>
                );
              })}
            </div>

            {state.phase === "reveal" && (
              <div className="mt-4 text-center">
                <p className={`font-semibold ${state.correct ? "text-emerald-300" : "text-amber-300"}`}>
                  {state.correct
                    ? `Correct! ${names[state.submitter === "A" ? "B" : "A" as Slot]} earns a point.`
                    : `Wrong guess. ${names[state.submitter as Slot]} fooled you!`}
                </p>
                <button className="btn btn-primary mt-3" onClick={() => sendAction({ type: "next" })}>
                  {state.round >= state.totalRounds ? "Finish" : "Next round"}
                </button>
              </div>
            )}
            {guess !== null && state.phase === "guess" && (
              <p className="mt-2 text-center text-xs text-muted">Waiting for the reveal…</p>
            )}
          </div>
        )}
      </div>

      {state.finished && <GameResult winner={state.winner} roundScores={state.scores} note="One point for each lie you catch." />}
    </div>
  );
}
