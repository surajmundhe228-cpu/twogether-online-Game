import { Chess } from "chess.js";
import type { ActionResult, GameModule, Slot } from "../types";

const COLORS: Record<Slot, "w" | "b"> = { A: "w", B: "b" };

function initialState() {
  const game = new Chess();
  return {
      fen: game.fen(),
      lastMove: null as { from: string; to: string } | null,
      finished: false,
      result: null as Slot | "draw" | null,
      inCheck: false,
      moveCount: 0,
    history: [] as string[],
  };
}

export const chess: GameModule = {
  id: "chess",
  init: initialState,
  action(state, action, slot): ActionResult {
    if (state.finished) return { ok: false, error: "Game over. Start a new one." };
    if (action.type === "restart") {
      Object.assign(state, initialState());
      return { ok: true };
    }
    if (action.type !== "move") return { ok: false, error: "Unknown move." };

    const game = new Chess(state.fen);
    if (game.turn() !== COLORS[slot]) return { ok: false, error: "That is not your piece." };

    const from = String(action.payload?.from || "");
    const to = String(action.payload?.to || "");
    const promotion = typeof action.payload?.promotion === "string" ? action.payload.promotion : "q";
    if (!/^[a-h][1-8]$/.test(from) || !/^[a-h][1-8]$/.test(to)) return { ok: false, error: "Bad square." };

    try {
      const move = game.move({ from, to, promotion });
      if (!move) return { ok: false, error: "Illegal move." };
      state.fen = game.fen();
      state.lastMove = { from: move.from, to: move.to };
      state.history = [...state.history, move.san];
      state.moveCount = state.history.length;
      state.inCheck = game.isCheck();

      if (game.isCheckmate()) {
        state.finished = true;
        state.result = slot;
      } else if (game.isDraw() || game.isStalemate() || game.isThreefoldRepetition() || game.isInsufficientMaterial()) {
        state.finished = true;
        state.result = "draw";
      }
      return { ok: true, finished: state.finished, winner: state.result };
    } catch {
      return { ok: false, error: "Illegal move." };
    }
  },
  view(state, slot) {
    const game = new Chess(state.fen);
    const moves = game.moves({ verbose: true }) as { from: string; to: string; promotion?: string; piece: string }[];
    return {
      fen: state.fen,
      lastMove: state.lastMove,
      finished: state.finished,
      result: state.result,
      inCheck: state.inCheck,
      moveCount: state.moveCount,
      history: state.history.slice(-12),
      you: slot,
      yourColor: COLORS[slot],
      turnColor: game.turn(),
      legalMoves: game.turn() === COLORS[slot]
        ? moves.map((m) => ({ from: m.from, to: m.to, promotion: m.promotion ?? null, piece: m.piece }))
        : [],
    };
  },
  winner(state) {
    return state.result;
  },
  finished(state) {
    return state.finished;
  },
};
