import type { ActionResult, GameModule, Slot } from "../types";

const WORDS = [
  "sunset", "pizza", "rocket", "umbrella", "guitar", "penguin", "castle", "rainbow",
  "coffee", "moon", "cactus", "bicycle", "snowman", "dragon", "cupcake", "lighthouse",
  "butterfly", "volcano", "treasure", "whale", "crown", "camera", "popcorn", "kite",
];

function initialState() {
  const word = WORDS[Math.floor(Math.random() * WORDS.length)];
  return {
      round: 1,
      totalRounds: 3,
      drawer: "A" as Slot,
      word,
      revealed: false,
      guesses: [] as { slot: Slot; text: string; correct: boolean; at: number }[],
      strokes: [] as { slot: Slot; points: { x: number; y: number }[]; color: string }[],
      scores: { A: 0, B: 0 } as Record<Slot, number>,
      foundBy: null as Slot | null,
      finished: false,
      winner: null as Slot | "draw" | null,
    startedAt: Date.now(),
  };
}

export const drawguess: GameModule = {
  id: "drawguess",
  init: initialState,
  action(state, action, slot): ActionResult {
    if (action.type === "restart") {
      Object.assign(state, initialState());
      return { ok: true };
    }
    if (state.finished) return { ok: false, error: "Game over." };

    if (action.type === "stroke") {
      if (state.revealed || slot !== state.drawer) return { ok: false, error: "Not your turn to draw." };
      const raw = Array.isArray(action.payload?.points) ? action.payload.points : [];
      const points = raw
        .slice(0, 200)
        .map((p: any) => ({ x: Number(p?.x), y: Number(p?.y) }))
        .filter((p: any) => Number.isFinite(p.x) && Number.isFinite(p.y) && p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1);
      if (!points.length) return { ok: false, error: "Empty stroke." };
      if (state.strokes.length > 900) state.strokes.splice(0, 200);
      state.strokes.push({ slot, points, color: "#f9a8d4" });
      return { ok: true };
    }

    if (action.type === "clear") {
      if (slot !== state.drawer || state.revealed) return { ok: false, error: "You cannot clear this canvas." };
      state.strokes = [];
      return { ok: true };
    }

    if (action.type === "guess") {
      if (state.revealed) return { ok: false, error: "Round is over." };
      if (slot === state.drawer) return { ok: false, error: "The artist cannot guess." };
      const text = String(action.payload?.text || "").trim().slice(0, 60);
      if (!text) return { ok: false, error: "Type a guess." };
      const correct = text.toLowerCase() === state.word.toLowerCase();
      state.guesses.push({ slot, text, correct, at: Date.now() });
      if (correct) {
        state.revealed = true;
        state.foundBy = slot;
        state.scores[slot] += 2;
        state.scores[state.drawer] += 1;
      }
      return { ok: true };
    }

    if (action.type === "reveal") {
      if (state.revealed) return { ok: false, error: "Already revealed." };
      if (slot === state.drawer) return { ok: false, error: "Only the guesser can give up." };
      state.revealed = true;
      return { ok: true };
    }

    if (action.type === "next") {
      if (!state.revealed) return { ok: false, error: "Reveal the round first." };
      if (state.finished) return { ok: false, error: "Game over." };
      if (state.round >= state.totalRounds) {
        state.finished = true;
        state.winner = state.scores.A === state.scores.B ? "draw" : state.scores.A > state.scores.B ? "A" : "B";
        return { ok: true, finished: true, winner: state.winner };
      }
      const round = state.round + 1;
      const drawer: Slot = state.drawer === "A" ? "B" : "A";
      Object.assign(state, initialState(), {
        round,
        drawer,
        scores: state.scores,
        finished: false,
      });
      return { ok: true };
    }

    return { ok: false, error: "Unknown action." };
  },
  view(state, slot) {
    const hiddenWord = slot !== state.drawer && !state.revealed;
    return {
      round: state.round,
      totalRounds: state.totalRounds,
      drawer: state.drawer,
      you: slot,
      youDraw: state.drawer === slot,
      word: hiddenWord ? null : state.word,
      revealed: state.revealed,
      guesses: state.guesses.slice(-12),
      strokes: state.strokes,
      scores: state.scores,
      foundBy: state.foundBy,
      finished: state.finished,
      winner: state.winner,
      startedAt: state.startedAt,
    };
  },
  winner(state) {
    return state.winner;
  },
  finished(state) {
    return state.finished;
  },
};
