import type { ActionResult, GameModule, Slot } from "../types";

const POOL = ["🍓", "🌙", "🐙", "⭐", "🍀", "🦊", "🎈", "🍕", "🔥", "💎", "🐳", "🌈"];

function makeSequence(length: number): string[] {
  const sequence: string[] = [];
  let last = "";
  while (sequence.length < length) {
    const next = POOL[Math.floor(Math.random() * POOL.length)];
    if (next === last) continue;
    sequence.push(next);
    last = next;
  }
  return sequence;
}

function initialState() {
  return {
    phase: "show" as "show" | "recall" | "result" | "over",
    sequence: makeSequence(4),
    round: 1,
    totalRounds: 4,
    ready: { A: false, B: false },
    submissions: { A: null as string | null, B: null as string | null },
    scores: { A: 0, B: 0 } as Record<Slot, number>,
    finished: false,
    winner: null as Slot | "draw" | null,
  };
}

export const memory: GameModule = {
  id: "memory",
  init: initialState,
  action(state, action, slot): ActionResult {
    if (action.type === "ready") {
      if (state.phase !== "show" || state.finished) return { ok: false, error: "Not now." };
      state.ready[slot] = true;
      if (state.ready.A && state.ready.B) {
        state.phase = "recall";
        state.ready = { A: false, B: false };
      }
      return { ok: true };
    }
    if (action.type === "submit") {
      if (state.phase !== "recall") return { ok: false, error: "Recall is closed." };
      if (state.submissions[slot]) return { ok: false, error: "You already submitted." };
      const value = String(action.payload?.value || "").trim().slice(0, 120);
      if (!value) return { ok: false, error: "Type what you remember." };
      state.submissions[slot] = value;
      if (state.submissions.A && state.submissions.B) {
        state.phase = "result";
        const target = state.sequence.join("");
        const normalize = (input: string) => input.replace(/\s+/g, "").trim();
        if (normalize(state.submissions.A) === target) state.scores.A += 1;
        if (normalize(state.submissions.B) === target) state.scores.B += 1;
      }
      return { ok: true };
    }
    if (action.type === "next") {
      if (state.phase !== "result") return { ok: false, error: "Finish this round first." };
      if (state.round >= state.totalRounds) {
        state.finished = true;
        state.phase = "over";
        state.winner = state.scores.A === state.scores.B ? "draw" : state.scores.A > state.scores.B ? "A" : "B";
        return { ok: true, finished: true, winner: state.winner };
      }
      state.round += 1;
      state.phase = "show";
      state.sequence = makeSequence(Math.min(4 + state.round - 1, 8));
      state.ready = { A: false, B: false };
      state.submissions = { A: null, B: null };
      return { ok: true };
    }
    if (action.type === "restart") {
      Object.assign(state, initialState());
      return { ok: true };
    }
    return { ok: false, error: "Unknown action." };
  },
  view(state, slot) {
    return {
      phase: state.phase,
      round: state.round,
      totalRounds: state.totalRounds,
      sequence: state.phase === "show" || state.phase === "result" || state.phase === "over" ? state.sequence : null,
      ready: state.ready,
      yourReady: state.ready[slot],
      submissions: state.phase === "result" || state.phase === "over" ? state.submissions : { you: state.submissions[slot] },
      scores: state.scores,
      finished: state.finished,
      winner: state.winner,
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
