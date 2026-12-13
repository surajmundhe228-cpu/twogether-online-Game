import type { ActionResult, GameModule, Slot } from "../types";

const COLS = 7;
const ROWS = 6;

function checkWin(board: Slot[][], col: number, row: number): number[] | null {
  const slot = board[col][row];
  const dirs = [
    [1, 0], [0, 1], [1, 1], [1, -1],
  ];
  for (const [dc, dr] of dirs) {
    const cells: number[] = [];
    for (let step = -3; step <= 3; step += 1) {
      const c = col + dc * step;
      const r = row + dr * step;
      if (c < 0 || c >= COLS || r < 0 || r >= ROWS) continue;
      if (board[c][r] === slot) cells.push(c * 10 + r);
    }
    if (cells.length >= 4) {
      // keep only a contiguous group of at least four
      for (let i = 0; i + 3 < cells.length; i += 1) {
        if (
          cells[i + 1] - cells[i] === dc * 10 + dr &&
          cells[i + 2] - cells[i] === (dc * 10 + dr) * 2 &&
          cells[i + 3] - cells[i] === (dc * 10 + dr) * 3
        ) {
          return [cells[i], cells[i + 1], cells[i + 2], cells[i + 3]];
        }
      }
    }
  }
  return null;
}

function initialState() {
  return {
      board: Array.from({ length: COLS }, () => [] as Slot[]),
      turn: "A" as Slot,
      starter: "A" as Slot,
      winner: null as Slot | "draw" | null,
      line: null as number[] | null,
      finished: false,
      moves: 0,
    lastMove: null as { col: number; row: number } | null,
  };
}

export const connect4: GameModule = {
  id: "connect4",
  init: initialState,
  action(state, action, slot): ActionResult {
    if (state.finished) return { ok: false, error: "This round is over. Start a new one." };
    if (action.type === "restart") {
      const starter: Slot = state.starter === "A" ? "B" : "A";
      Object.assign(state, initialState(), { starter });
      state.turn = starter;
      return { ok: true };
    }
    if (action.type !== "drop") return { ok: false, error: "Unknown move." };
    const col = Number(action.payload?.col);
    if (!Number.isInteger(col) || col < 0 || col >= COLS) return { ok: false, error: "Bad column." };
    if (state.turn !== slot) return { ok: false, error: "Wait for your turn." };
    if (state.board[col].length >= ROWS) return { ok: false, error: "That column is full." };

    const row = state.board[col].length;
    state.board[col].push(slot);
    state.lastMove = { col, row };
    state.moves += 1;
    const line = checkWin(state.board, col, row);
    if (line) {
      state.winner = slot;
      state.line = line;
      state.finished = true;
    } else if (state.moves >= COLS * ROWS) {
      state.winner = "draw";
      state.finished = true;
    } else {
      state.turn = slot === "A" ? "B" : "A";
    }
    return { ok: true, finished: state.finished, winner: state.winner };
  },
  view(state, slot) {
    return { ...state, you: slot };
  },
  winner(state) {
    return state.winner;
  },
  finished(state) {
    return state.finished;
  },
};
