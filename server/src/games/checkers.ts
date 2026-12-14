import type { ActionResult, GameModule, Slot } from "../types";

/** Board is 64 cells, reading left to right, top to bottom.
 *  Only dark squares are used: (row + col) % 2 === 1.
 *  A starts at the bottom and moves up. B starts at the top and moves down.
 */
type Piece = string | null; // "A" | "AK" | "B" | "BK"

interface Move {
  from: number;
  to: number;
  capture: number | null;
}

const idx = (row: number, col: number) => row * 8 + col;
const rowOf = (i: number) => Math.floor(i / 8);
const colOf = (i: number) => i % 8;
const colorOf = (piece: Piece) => (piece ? piece[0] : null);
const kingOf = (piece: Piece) => Boolean(piece && piece.length === 2);
const mark = (slot: Slot, king: boolean) => (king ? `${slot}K` : slot);

function startBoard(): Piece[] {
  const board: Piece[] = Array<Piece>(64).fill(null);
  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      if ((row + col) % 2 !== 1) continue;
      if (row <= 2) board[idx(row, col)] = "B";
      if (row >= 5) board[idx(row, col)] = "A";
    }
  }
  return board;
}

function directions(piece: Piece): [number, number][] {
  const slot = colorOf(piece) as Slot;
  if (kingOf(piece)) {
    return [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ];
  }
  const forward = slot === "A" ? -1 : 1;
  return [
    [forward, -1],
    [forward, 1],
  ];
}

export function legalMoves(board: Piece[], slot: Slot): Move[] {
  const steps: Move[] = [];
  const jumps: Move[] = [];

  for (let from = 0; from < 64; from += 1) {
    const piece = board[from];
    if (!piece || colorOf(piece) !== slot) continue;
    const row = rowOf(from);
    const col = colOf(from);

    for (const [dr, dc] of directions(piece)) {
      const r1 = row + dr;
      const c1 = col + dc;
      if (r1 < 0 || r1 > 7 || c1 < 0 || c1 > 7) continue;
      const near = idx(r1, c1);
      const target = board[near];

      if (!target) {
        steps.push({ from, to: near, capture: null });
        continue;
      }
      if (colorOf(target) === slot) continue;

      const r2 = row + dr * 2;
      const c2 = col + dc * 2;
      if (r2 < 0 || r2 > 7 || c2 < 0 || c2 > 7) continue;
      const landing = idx(r2, c2);
      if (board[landing]) continue;
      jumps.push({ from, to: landing, capture: near });
    }
  }

  return jumps.length > 0 ? jumps : steps;
}

function initialState() {
  return {
    board: startBoard(),
    turn: "A" as Slot,
    starter: "A" as Slot,
    finished: false,
    winner: null as Slot | "draw" | null,
    lastMove: null as { from: number; to: number } | null,
    moves: 0,
    sinceCapture: 0,
  };
}

export const checkers: GameModule = {
  id: "checkers",
  init: initialState,
  action(state, action, slot): ActionResult {
    if (state.finished) return { ok: false, error: "This game is over. Start a new one." };

    if (action.type === "restart") {
      const starter: Slot = state.starter === "A" ? "B" : "A";
      Object.assign(state, initialState(), { starter });
      state.turn = starter;
      return { ok: true };
    }

    if (action.type !== "move") return { ok: false, error: "Unknown move." };
    if (state.turn !== slot) return { ok: false, error: "Wait for your turn." };

    const from = Number(action.payload?.from);
    const to = Number(action.payload?.to);
    if (!Number.isInteger(from) || !Number.isInteger(to)) return { ok: false, error: "Bad square." };

    const move = legalMoves(state.board, slot).find((m) => m.from === from && m.to === to);
    if (!move) {
      const anyJump = legalMoves(state.board, slot).some((m) => m.capture !== null);
      return {
        ok: false,
        error: anyJump ? "A capture is available. Take it." : "That move is not allowed.",
      };
    }

    const piece = state.board[from] as string;
    state.board[from] = null;
    if (move.capture !== null) {
      state.board[move.capture] = null;
      state.sinceCapture = 0;
    } else {
      state.sinceCapture += 1;
    }

    const lastRow = slot === "A" ? 0 : 7;
    const promoted = colorOf(piece) === slot && !kingOf(piece) && rowOf(to) === lastRow;
    state.board[to] = mark(slot, kingOf(piece) || promoted);
    state.lastMove = { from, to };
    state.moves += 1;
    state.turn = slot === "A" ? "B" : "A";

    const opponent: Slot = state.turn;
    const opponentHasPiece = (state.board as Piece[]).some((cell) => colorOf(cell) === opponent);
    const opponentCanMove = opponentHasPiece && legalMoves(state.board, opponent).length > 0;

    if (!opponentCanMove) {
      state.winner = slot;
      state.finished = true;
    } else if (state.sinceCapture >= 60) {
      state.winner = "draw";
      state.finished = true;
    }

    return { ok: true, finished: state.finished, winner: state.winner };
  },
  view(state, slot) {
    const moves = state.turn === slot ? legalMoves(state.board, slot) : [];
    const count = (target: Slot) => (state.board as Piece[]).filter((cell) => colorOf(cell) === target).length;
    return {
      board: state.board,
      turn: state.turn,
      you: slot,
      moves: state.moves,
      lastMove: state.lastMove,
      finished: state.finished,
      winner: state.winner,
      legalMoves: moves,
      mustCapture: moves.some((m) => m.capture !== null),
      pieces: { A: count("A"), B: count("B") },
    };
  },
  winner(state) {
    return state.winner;
  },
  finished(state) {
    return state.finished;
  },
};
