import { useState } from "react";
import { RotateCw, Shuffle, Check, Crosshair } from "lucide-react";
import { useRoom } from "../context/RoomContext";
import { GameResult } from "./GameResult";

const SIZE = 10;
const FLEET = [5, 4, 3, 3, 2];
const LETTERS = "ABCDEFGHIJ";

const label = (cell: number) => `${LETTERS[Math.floor(cell / SIZE)]}${(cell % SIZE) + 1}`;

function randomFleet(): number[][] {
  const taken = new Set<number>();
  const ships: number[][] = [];
  for (const size of FLEET) {
    let placed: number[] | null = null;
    for (let attempt = 0; attempt < 400 && !placed; attempt += 1) {
      const horizontal = Math.random() < 0.5;
      const row = Math.floor(Math.random() * SIZE);
      const col = Math.floor(Math.random() * SIZE);
      const maxRow = horizontal ? row : row + size - 1;
      const maxCol = horizontal ? col + size - 1 : col;
      if (maxRow >= SIZE || maxCol >= SIZE) continue;
      const cells = Array.from({ length: size }, (_, i) =>
        horizontal ? row * SIZE + col + i : (row + i) * SIZE + col,
      );
      if (cells.some((c) => taken.has(c))) continue;
      placed = cells;
    }
    if (placed) {
      placed.forEach((c) => taken.add(c));
      ships.push(placed);
    }
  }
  return ships;
}

export function Battleship({ state }: { state: any }) {
  const { room, sendAction } = useRoom();
  const [ships, setShips] = useState<number[][]>([]);
  const [orientation, setOrientation] = useState<"h" | "v">("h");
  const [error, setError] = useState("");
  const [lastCell, setLastCell] = useState<number | null>(null);
  if (!room) return null;

  const phase = state.phase as "placing" | "battle" | "over";
  const myTurn = state.turn === room.you;
  const partner = room.players[room.you === "A" ? "B" : "A"];
  const occupied = new Set(ships.flat());
  const nextSize = FLEET[ships.length];

  const tryPlace = (cell: number) => {
    setError("");
    if (ships.length >= FLEET.length) return;
    const row = Math.floor(cell / SIZE);
    const col = cell % SIZE;
    const cells = Array.from({ length: nextSize }, (_, i) =>
      orientation === "h" ? row * SIZE + col + i : (row + i) * SIZE + col,
    );
    const overflow = orientation === "h" ? col + nextSize > SIZE : row + nextSize > SIZE;
    if (overflow) {
      setError("That ship does not fit. Try another spot or rotate it.");
      return;
    }
    if (cells.some((c) => occupied.has(c))) {
      setError("Ships cannot overlap.");
      return;
    }
    setShips((prev) => [...prev, cells]);
  };

  const fire = (cell: number) => {
    if (phase !== "battle" || !myTurn) return;
    if (state.yourShots.includes(cell)) return;
    setLastCell(cell);
    sendAction({ type: "fire", payload: { cell } });
  };

  if (phase === "placing") {
    return (
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-semibold">Place your fleet</p>
            <p className="text-xs text-muted">
              {ships.length < FLEET.length
                ? `Next ship: ${nextSize} cells · tap a square to place it`
                : "All ships placed. Ready when you are."}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setOrientation((v) => (v === "h" ? "v" : "h"))}
              aria-label="Rotate ship"
            >
              <RotateCw className="h-4 w-4" /> {orientation === "h" ? "Horizontal" : "Vertical"}
            </button>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setShips([]);
                setError("");
              }}
            >
              Reset
            </button>
          </div>
        </div>

        <div className="mx-auto grid max-w-md grid-cols-10 gap-[3px] rounded-2xl border border-[color:var(--border)] bg-[#0c1730]/60 p-2">
          {Array.from({ length: SIZE * SIZE }).map((_, cell) => {
            const isShip = occupied.has(cell);
            return (
              <button
                key={cell}
                onClick={() => tryPlace(cell)}
                disabled={ships.length >= FLEET.length}
                className={`aspect-square rounded-[3px] text-[8px] transition ${
                  isShip ? "bg-gradient-to-br from-cyan-400 to-blue-600" : "bg-white/5 hover:bg-cyan-400/30"
                }`}
                aria-label={`Place ship at ${label(cell)}`}
              />
            );
          })}
        </div>

        {error && <p className="mt-2 text-center text-xs text-rose-300">{error}</p>}

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setShips(randomFleet());
              setError("");
            }}
          >
            <Shuffle className="h-4 w-4" /> Random fleet
          </button>
          <button
            className="btn btn-primary btn-sm"
            disabled={ships.length !== FLEET.length}
            onClick={() => sendAction({ type: "place", payload: { ships } })}
          >
            <Check className="h-4 w-4" /> Ready for battle
          </button>
        </div>
        <p className="mt-3 text-center text-xs text-muted">
          {state.ready ? "Your fleet is locked in. Waiting for your partner…" : state.partnerReady ? "Your partner is ready. Place your fleet." : "Your fleet stays hidden from your partner."}
        </p>
      </div>
    );
  }

  const myResults: { cell: number; hit: boolean }[] = state.yourResults ?? [];
  const sunk = new Set<number>(state.opponentSunkCells ?? []);
  const incoming = new Set<number>(state.incomingAll ?? []);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-semibold">
            {state.finished
              ? state.winner === room.you
                ? "You sank the whole fleet!"
                : `${partner?.nickname ?? "Partner"} won the battle`
              : myTurn
                ? state.lastShot?.hit
                  ? "Hit! Fire again."
                  : "Your turn — call a shot"
                : `${partner?.nickname ?? "Partner"} is aiming…`}
          </p>
          <p className="text-xs text-muted">
            Your hits: {myResults.filter((r) => r.hit).length} · Sunk enemy cells: {sunk.size}
          </p>
        </div>
        <span className={`chip ${myTurn ? "!border-emerald-300/50" : ""}`}>
          <Crosshair className="h-3.5 w-3.5" /> {state.finished ? "Battle over" : myTurn ? "Your turn" : "Their turn"}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Enemy waters</p>
          <div className="grid grid-cols-10 gap-[2px] rounded-xl border border-[color:var(--border)] bg-[#0b1a33]/70 p-1.5">
            {Array.from({ length: SIZE * SIZE }).map((_, cell) => {
              const result = myResults.find((r) => r.cell === cell);
              const isSunk = sunk.has(cell);
              return (
                <button
                  key={cell}
                  onClick={() => fire(cell)}
                  disabled={phase !== "battle" || !myTurn || Boolean(result)}
                  className={`aspect-square rounded-[2px] transition ${
                    isSunk
                      ? "bg-rose-600/80"
                      : result?.hit
                        ? "bg-orange-500/80"
                        : result
                          ? "bg-slate-600/60"
                          : "bg-sky-400/10 hover:bg-cyan-400/40"
                  } ${!result && myTurn && phase === "battle" ? "cursor-crosshair" : ""}`}
                  aria-label={`Fire at ${label(cell)}`}
                />
              );
            })}
          </div>
          <div className="mt-2 flex flex-wrap gap-3 text-[10px] text-muted">
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 bg-orange-500" /> hit</span>
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 bg-slate-600" /> miss</span>
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 bg-rose-600" /> sunk</span>
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Your fleet</p>
          <div className="grid grid-cols-10 gap-[2px] rounded-xl border border-[color:var(--border)] bg-[#0c1730]/60 p-1.5">
            {Array.from({ length: SIZE * SIZE }).map((_, cell) => {
              const hasShip = (state.yourShips as number[]).includes(cell);
              const hit = incoming.has(cell);
              return (
                <div
                  key={cell}
                  className={`aspect-square rounded-[2px] ${
                    hit && hasShip
                      ? "bg-rose-500"
                      : hit
                        ? "bg-slate-500/50"
                        : hasShip
                          ? "bg-cyan-400/70"
                          : "bg-white/5"
                  }`}
                  aria-label={`${label(cell)}${hasShip ? " ship" : ""}${hit ? " hit" : ""}`}
                />
              );
            })}
          </div>
          <p className="mt-2 text-[10px] text-muted">
            Your partner cannot see these ship positions until they sink them.
          </p>
        </div>
      </div>

      {lastCell !== null && myResults.some((r) => r.cell === lastCell) && (
        <p className="mt-3 text-center text-xs text-muted" aria-live="polite">
          Last call: {label(lastCell)} — {myResults.find((r) => r.cell === lastCell)?.hit ? "hit" : "miss"}.
        </p>
      )}

      {state.finished && <GameResult winner={state.winner} note="All five ships of one fleet were sunk." />}
    </div>
  );
}
