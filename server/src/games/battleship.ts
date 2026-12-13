import type { ActionResult, GameModule, Slot } from "../types";

const SIZE = 10;
/** 5, 4, 3, 3, 2 */
const FLEET = [5, 4, 3, 3, 2];

const key = (r: number, c: number) => r * SIZE + c;
const inBounds = (r: number, c: number) => r >= 0 && r < SIZE && c >= 0 && c < SIZE;
const cellsOf = (id: number) => [Math.floor(id / SIZE), id % SIZE];

function validateFleet(ships: unknown): number[][] | null {
  if (!Array.isArray(ships) || ships.length !== FLEET.length) return null;
  const seen = new Set<number>();
  const parsed: number[][] = [];
  for (const ship of ships) {
    if (!Array.isArray(ship) || ship.length < 2 || ship.length > 5) return null;
    const cells: number[] = [];
    for (const raw of ship) {
      const cell = Number(raw);
      if (!Number.isInteger(cell) || cell < 0 || cell >= SIZE * SIZE) return null;
      if (seen.has(cell)) return null;
      seen.add(cell);
      cells.push(cell);
    }
    const rows = cells.map((c) => cellsOf(c)[0]);
    const cols = cells.map((c) => cellsOf(c)[1]);
    const sameRow = rows.every((r) => r === rows[0]);
    const sameCol = cols.every((c) => c === cols[0]);
    if (!sameRow && !sameCol) return null;
    const sortedRows = [...rows].sort((a, b) => a - b);
    const sortedCols = [...cols].sort((a, b) => a - b);
    for (let i = 1; i < cells.length; i += 1) {
      const step = sameRow ? sortedCols[i] - sortedCols[i - 1] : sortedRows[i] - sortedRows[i - 1];
      if (step !== 1) return null;
    }
    parsed.push(cells);
  }
  const lengths = parsed.map((s) => s.length).sort((a, b) => a - b);
  if (JSON.stringify(lengths) !== JSON.stringify([...FLEET].sort((a, b) => a - b))) return null;
  return parsed;
}

function allSunk(ships: number[], shots: number[]) {
  return ships.every((cell) => shots.includes(cell));
}

function sunkCells(ships: number[], shots: number[]) {
  // group by the fleet of a player is not kept separate; reveal cells that are hit
  // and belong to a ship whose every cell is hit
  return ships.filter((cell) => shots.includes(cell));
}

function initialState() {
  return {
      phase: "placing" as "placing" | "battle" | "over",
      ships: { A: [] as number[], B: [] as number[] },
      fleets: { A: [] as number[][], B: [] as number[][] },
      ready: { A: false, B: false },
      shots: { A: [] as number[], B: [] as number[] },
      hits: { A: 0, B: 0 },
      turn: "A" as Slot,
      winner: null as Slot | null,
      finished: false,
    lastShot: null as { by: Slot; cell: number; hit: boolean; sunk: boolean } | null,
  };
}

export const battleship: GameModule = {
  id: "battleship",
  init: initialState,
  action(state, action, slot): ActionResult {
    if (state.finished) return { ok: false, error: "The battle is over." };

    if (action.type === "restart") {
      Object.assign(state, initialState());
      return { ok: true };
    }

    if (action.type === "place") {
      if (state.phase !== "placing") return { ok: false, error: "Placement is closed." };
      if (state.ready[slot]) return { ok: false, error: "Your fleet is already placed." };
      const fleet = validateFleet(action.payload?.ships);
      if (!fleet) return { ok: false, error: "Place all five ships inside the grid." };
      state.fleets[slot] = fleet;
      state.ships[slot] = fleet.flat();
      state.ready[slot] = true;
      if (state.ready.A && state.ready.B) {
        state.phase = "battle";
        state.turn = "A";
      }
      return { ok: true };
    }

    if (action.type === "fire") {
      if (state.phase !== "battle") return { ok: false, error: "The battle has not started." };
      if (state.turn !== slot) return { ok: false, error: "Wait for your turn." };
      const cell = Number(action.payload?.cell);
      if (!Number.isInteger(cell) || cell < 0 || cell >= SIZE * SIZE) return { ok: false, error: "Bad target." };
      if (state.shots[slot].includes(cell)) return { ok: false, error: "You already fired there." };
      const opponent = slot === "A" ? "B" : "A";
      state.shots[slot].push(cell);
      const hit = state.ships[opponent].includes(cell);
      const ship = state.fleets[opponent].find((s: number[]) => s.includes(cell));
      const sunk = Boolean(ship && ship.every((c: number) => state.shots[slot].includes(c)));
      state.lastShot = { by: slot, cell, hit, sunk };
      if (hit) state.hits[slot] += 1;
      if (allSunk(state.ships[opponent], state.shots[slot])) {
        state.winner = slot;
        state.finished = true;
        state.phase = "over";
      } else if (!hit) {
        state.turn = opponent;
      }
      return { ok: true, finished: state.finished, winner: state.winner };
    }

    return { ok: false, error: "Unknown move." };
  },
  view(state, slot) {
    const opponent: Slot = slot === "A" ? "B" : "A";
    const oppShots = state.shots[opponent];
    return {
      phase: state.phase,
      yourShips: state.ships[slot],
      yourFleet: state.fleets[slot],
      yourShots: state.shots[slot],
      yourResults: state.shots[slot].map((cell: number) => ({
        cell,
        hit: state.ships[opponent].includes(cell),
      })),
      opponentSunkCells: state.fleets[opponent]
        .filter((ship: number[]) => ship.every((c: number) => state.shots[slot].includes(c)))
        .flat(),
      incomingAll: oppShots,
      incoming: state.ships[slot].map((cell: number) => ({
        cell,
        hit: oppShots.includes(cell),
        sunk: sunkCells(state.ships[slot], oppShots).includes(cell),
      })),
      opponentShipCellsRevealed: state.finished ? state.ships[opponent] : [],
      ready: state.ready[slot],
      partnerReady: state.ready[opponent],
      turn: state.turn,
      hits: state.hits,
      winner: state.winner,
      finished: state.finished,
      lastShot: state.lastShot,
      you: slot,
    };
  },
  winner(state) {
    return state.winner;
  },
  finished(state) {
    return state.finished;
  },
};
