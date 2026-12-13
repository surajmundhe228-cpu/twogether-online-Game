import { useEffect, useRef, useState } from "react";
import { Eraser, Eye, Send } from "lucide-react";
import { useRoom } from "../context/RoomContext";
import { GameResult } from "./GameResult";

interface Point {
  x: number;
  y: number;
}

interface Stroke {
  points: Point[];
}

const W = 100;
const H = 75;

export function DrawGuess({ state }: { state: any }) {
  const { room, sendAction } = useRoom();
  const [current, setCurrent] = useState<Point[]>([]);
  const [guess, setGuess] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const drawing = useRef(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    setElapsed(Math.floor((Date.now() - (state.startedAt ?? Date.now())) / 1000));
    const timer = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - (state.startedAt ?? Date.now())) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [state.startedAt, state.round]);

  useEffect(() => {
    setGuess("");
    setCurrent([]);
  }, [state.round]);

  if (!room) return null;
  const strokes: Stroke[] = state.strokes ?? [];
  const partner = room.players[room.you === "A" ? "B" : "A"];
  const canDraw = state.youDraw && !state.revealed && !state.finished;

  const toPoint = (event: React.PointerEvent): Point => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
    };
  };

  const onDown = (event: React.PointerEvent) => {
    if (!canDraw) return;
    drawing.current = true;
    (event.target as Element).setPointerCapture?.(event.pointerId);
    setCurrent([toPoint(event)]);
  };
  const onMove = (event: React.PointerEvent) => {
    if (!canDraw || !drawing.current) return;
    setCurrent((prev) => (prev.length > 220 ? prev : [...prev, toPoint(event)]));
  };
  const onUp = () => {
    if (!drawing.current) return;
    drawing.current = false;
    if (current.length > 1) {
      sendAction({ type: "stroke", payload: { points: current } });
    }
    setCurrent([]);
  };

  const submitGuess = (event: React.FormEvent) => {
    event.preventDefault();
    const value = guess.trim();
    if (!value) return;
    sendAction({ type: "guess", payload: { text: value } });
    setGuess("");
  };

  const myGuesses = (state.guesses ?? []).filter((g: any) => g.slot === room.you);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-semibold">
            {state.revealed
              ? state.foundBy === room.you
                ? "You guessed it!"
                : state.foundBy
                  ? `${partner?.nickname ?? "Partner"} guessed it`
                  : "Nobody guessed this one"
              : state.youDraw
                ? "Draw the secret word"
                : "Guess what your partner is drawing"}
          </p>
          <p className="text-xs text-muted">
            Round {state.round} of {state.totalRounds} · {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")}
            {" "}· scores {state.scores.A}–{state.scores.B}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {state.youDraw && (
            <span className="chip">Word: {state.word ?? "…"}</span>
          )}
          {state.youDraw && !state.revealed && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => sendAction({ type: "clear" })}
              aria-label="Clear canvas"
            >
              <Eraser className="h-4 w-4" />
            </button>
          )}
          {!state.youDraw && !state.revealed && (
            <button className="btn btn-ghost btn-sm" onClick={() => sendAction({ type: "reveal" })}>
              <Eye className="h-4 w-4" /> Give up
            </button>
          )}
        </div>
      </div>

      <div className={`relative overflow-hidden rounded-2xl border ${canDraw ? "border-fuchsia-400/50" : "border-[color:var(--border-strong)]"} bg-[#f8f1ff]`}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className={`w-full touch-none ${canDraw ? "cursor-crosshair" : "cursor-default"}`}
          style={{ aspectRatio: "4 / 3" }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerLeave={onUp}
          role="img"
          aria-label="Shared drawing canvas"
        >
          <rect width={W} height={H} fill="#f8f1ff" />
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 12.5} y1={0} x2={i * 12.5} y2={H} stroke="#e9d9ff" strokeWidth={0.15} />
          ))}
          {Array.from({ length: 7 }).map((_, i) => (
            <line key={`h${i}`} x1={0} y1={i * 12.5} x2={W} y2={i * 12.5} stroke="#e9d9ff" strokeWidth={0.15} />
          ))}
          {strokes.map((stroke, index) => (
            <polyline
              key={index}
              points={stroke.points.map((p) => `${p.x * W},${p.y * H}`).join(" ")}
              fill="none"
              stroke="#7c3aed"
              strokeWidth={1.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
          {current.length > 1 && (
            <polyline
              points={current.map((p) => `${p.x * W},${p.y * H}`).join(" ")}
              fill="none"
              stroke="#db2777"
              strokeWidth={1.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {state.revealed && (
            <g>
              <rect x={W / 2 - 26} y={H / 2 - 8} width={52} height={16} rx={8} fill="#0f0620" opacity={0.9} />
              <text x={W / 2} y={H / 2 + 2} textAnchor="middle" fontSize={7} fill="#fff" fontFamily="Outfit">
                {state.word}
              </text>
            </g>
          )}
        </svg>
        {!canDraw && !state.revealed && (
          <div className="pointer-events-none absolute inset-x-0 top-2 flex justify-center">
            <span className="rounded-full bg-black/40 px-3 py-1 text-[10px] text-white/80 backdrop-blur">
              {state.youDraw ? "Canvas is locked" : "Your partner is drawing…"}
            </span>
          </div>
        )}
      </div>

      {!state.youDraw && !state.revealed && (
        <div className="mt-3">
          <form onSubmit={submitGuess} className="flex gap-2">
            <input
              className="field"
              value={guess}
              onChange={(event) => setGuess(event.target.value)}
              placeholder="Type your guess…"
              maxLength={40}
              aria-label="Your guess"
            />
            <button type="submit" className="btn btn-primary !px-4" aria-label="Send guess">
              <Send className="h-4 w-4" />
            </button>
          </form>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {myGuesses.slice(-4).map((g: any, index: number) => (
              <span key={index} className={`chip ${g.correct ? "!border-emerald-300/50 !text-emerald-200" : ""}`}>
                {g.text} {g.correct ? "✓" : ""}
              </span>
            ))}
          </div>
        </div>
      )}

      {state.youDraw && (
        <div className="mt-3 max-h-24 overflow-y-auto rounded-xl bg-[color:var(--panel-soft)] p-2 text-xs">
          <p className="mb-1 font-semibold text-muted">Guesses</p>
          {(state.guesses ?? []).length === 0 && <p className="text-muted">No guesses yet.</p>}
          {(state.guesses ?? []).map((g: any, index: number) => (
            <p key={index} className={g.correct ? "text-emerald-300" : ""}>
              {g.text} {g.correct ? "✓" : ""}
            </p>
          ))}
        </div>
      )}

      {state.revealed && !state.finished && (
        <div className="mt-3 flex flex-col items-center gap-2">
          <p className="text-sm text-muted">
            The word was <strong className="text-[color:var(--text)]">{state.word}</strong>.
          </p>
          <button className="btn btn-primary" onClick={() => sendAction({ type: "next" })}>
            Next round
          </button>
        </div>
      )}

      {state.finished && (
        <GameResult winner={state.winner} roundScores={state.scores} note="Drawing points: 2 for the guesser, 1 for the artist." />
      )}
    </div>
  );
}
