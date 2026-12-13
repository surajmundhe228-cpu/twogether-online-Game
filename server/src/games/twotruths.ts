import type { ActionResult, GameModule, Slot } from "../types";
import { cleanText } from "../utils/validate";

function initialState() {
  return {
      round: 1,
      totalRounds: 4,
      phase: "submit" as "submit" | "guess" | "reveal" | "over",
      submitter: "A" as Slot,
      statements: {} as Partial<Record<Slot, string[]>>,
      lieIndex: {} as Partial<Record<Slot, number>>,
      guesses: {} as Partial<Record<Slot, number>>,
      correct: null as boolean | null,
      scores: { A: 0, B: 0 } as Record<Slot, number>,
      finished: false,
    winner: null as Slot | "draw" | null,
  };
}

export const twotruths: GameModule = {
  id: "two-truths",
  init: initialState,
  action(state, action, slot): ActionResult {
    if (action.type === "restart") {
      Object.assign(state, initialState());
      return { ok: true };
    }
    if (state.finished) return { ok: false, error: "Game over. Start a new one." };

    if (action.type === "submit") {
      if (state.phase !== "submit") return { ok: false, error: "Statements are already in." };
      if (slot !== state.submitter) return { ok: false, error: "Your partner writes first this round." };
      const raw = Array.isArray(action.payload?.statements) ? action.payload.statements : [];
      const statements = raw.map((s: unknown) => cleanText(s, 120));
      const lieIndex = Number(action.payload?.lieIndex);
      if (statements.length !== 3 || statements.some((s: string) => s.length < 2)) {
        return { ok: false, error: "Write three short statements." };
      }
      if (new Set(statements.map((s: string) => s.toLowerCase())).size !== 3) {
        return { ok: false, error: "All three statements must be different." };
      }
      if (![0, 1, 2].includes(lieIndex)) return { ok: false, error: "Mark which one is the lie." };
      state.statements[slot] = statements;
      state.lieIndex[slot] = lieIndex;
      state.phase = "guess";
      return { ok: true };
    }

    if (action.type === "guess") {
      if (state.phase !== "guess") return { ok: false, error: "Nothing to guess right now." };
      if (slot === state.submitter) return { ok: false, error: "Wait for your partner's guess." };
      const index = Number(action.payload?.index);
      if (![0, 1, 2].includes(index)) return { ok: false, error: "Pick one statement." };
      state.guesses[slot] = index;
      const truth = state.lieIndex[state.submitter]!;
      state.correct = index === truth;
      if (state.correct) state.scores[slot] += 1;
      state.phase = "reveal";
      return { ok: true };
    }

    if (action.type === "next") {
      if (state.phase !== "reveal") return { ok: false, error: "Finish the guess first." };
      if (state.round >= state.totalRounds) {
        state.finished = true;
        state.phase = "over";
        state.winner = state.scores.A === state.scores.B ? "draw" : state.scores.A > state.scores.B ? "A" : "B";
        return { ok: true, finished: true, winner: state.winner };
      }
      state.round += 1;
      state.phase = "submit";
      state.submitter = state.submitter === "A" ? "B" : "A";
      state.statements = {};
      state.lieIndex = {};
      state.guesses = {};
      state.correct = null;
      return { ok: true };
    }

    return { ok: false, error: "Unknown action." };
  },
  view(state, slot) {
    const submitter = state.submitter;
    const reveal = state.phase === "reveal" || state.phase === "over";
    return {
      round: state.round,
      totalRounds: state.totalRounds,
      phase: state.phase,
      submitter,
      you: slot,
      youSubmit: slot === submitter,
      statements: state.statements[submitter] ?? null,
      lieIndex: reveal ? state.lieIndex[submitter] ?? null : null,
      guesses: state.guesses,
      correct: state.correct,
      scores: state.scores,
      finished: state.finished,
      winner: state.winner,
    };
  },
  winner(state) {
    return state.winner;
  },
  finished(state) {
    return state.finished;
  },
};
