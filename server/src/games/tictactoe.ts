import type { ActionResult, GameModule, Slot } from "../types";

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function winningLine(board: (Slot | null)[]) {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return line;
  }
  return null;
}

function initialState() {
  return {
      board: Array<Slot | null>(9).fill(null),
      turn: "A" as Slot,
      starter: "A" as Slot,
      marks: { A: "X", B: "O" },
      winner: null as Slot | "draw" | null,
      line: null as number[] | null,
      finished: false,
      moves: 0,
    lastMove: null as number | null,
  };
}

export const tictactoe: GameModule = {
  id: "tictactoe",
  init: initialState,
  action(state, action, slot): ActionResult {
    if (state.finished) return { ok: false, error: "This round is over. Start a new one." };

    if (action.type === "restart") {
      const starter: Slot = state.starter === "A" ? "B" : "A";
      Object.assign(state, initialState(), { starter });
      state.turn = starter;
      return { ok: true };
    }

    if (action.type !== "place") return { ok: false, error: "Unknown move." };
    const index = Number(action.payload?.index);
    if (!Number.isInteger(index) || index < 0 || index > 8) return { ok: false, error: "Bad cell." };
    if (state.board[index]) return { ok: false, error: "That cell is taken." };
    if (state.turn !== slot) return { ok: false, error: "Wait for your turn." };

    state.board[index] = slot;
    state.lastMove = index;
    state.moves += 1;
    const line = winningLine(state.board);
    if (line) {
      state.winner = slot;
      state.line = line;
      state.finished = true;
    } else if (state.moves === 9) {
      state.winner = "draw";
      state.finished = true;
    } else {
      state.turn = slot === "A" ? "B" : "A";
    }
    return { ok: true, finished: state.finished, winner: state.winner };
  },
  view(state, slot) {
    return { ...state, you: slot, mark: state.marks[slot] };
  },
  winner(state) {
    return state.winner;
  },
  finished(state) {
    return state.finished;
  },
};
