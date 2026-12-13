import type { ActionResult, GameModule, Slot } from "../types";

const BEATS: Record<string, string> = { rock: "scissors", paper: "rock", scissors: "paper" };
const CHOICES = ["rock", "paper", "scissors"];

function initialState(options: any) {
  const bestOf = [3, 5].includes(Number(options?.bestOf)) ? Number(options.bestOf) : 3;
  return {
      bestOf,
      needWins: Math.floor(bestOf / 2) + 1,
      round: 1,
      picks: { A: null as string | null, B: null as string | null },
      revealed: false,
      roundWinner: null as Slot | "draw" | null,
      scores: { A: 0, B: 0 } as Record<Slot, number>,
      matchWinner: null as Slot | null,
    finished: false,
  };
}

export const rps: GameModule = {
  id: "rps",
  init(ctx) {
    return initialState(ctx.options);
  },
  action(state, action, slot): ActionResult {
    if (state.finished) return { ok: false, error: "Match finished. Rematch?" };

    if (action.type === "restart") {
      Object.assign(state, initialState({ bestOf: state.bestOf }));
      return { ok: true };
    }

    if (action.type === "pick") {
      if (state.revealed) return { ok: false, error: "This round is already revealed." };
      const value = String(action.payload?.value || "");
      if (!CHOICES.includes(value)) return { ok: false, error: "Pick rock, paper or scissors." };
      if (state.picks[slot]) return { ok: false, error: "You already picked. Wait for your partner." };
      state.picks[slot] = value;
      if (state.picks.A && state.picks.B) {
        state.revealed = true;
        if (state.picks.A === state.picks.B) state.roundWinner = "draw";
        else state.roundWinner = BEATS[state.picks.A!] === state.picks.B ? "A" : "B";
        if (state.roundWinner !== "draw") state.scores[state.roundWinner] += 1;
        if (state.scores.A >= state.needWins || state.scores.B >= state.needWins) {
          state.matchWinner = state.scores.A > state.scores.B ? "A" : "B";
          state.finished = true;
        }
      }
      return { ok: true, finished: state.finished, winner: state.matchWinner };
    }

    if (action.type === "next") {
      if (!state.revealed) return { ok: false, error: "Reveal the round first." };
      if (state.finished) return { ok: false, error: "Match finished." };
      state.round += 1;
      state.picks = { A: null, B: null };
      state.revealed = false;
      state.roundWinner = null;
      return { ok: true };
    }

    return { ok: false, error: "Unknown move." };
  },
  view(state, slot) {
    return {
      bestOf: state.bestOf,
      needWins: state.needWins,
      round: state.round,
      revealed: state.revealed,
      roundWinner: state.roundWinner,
      scores: state.scores,
      matchWinner: state.matchWinner,
      finished: state.finished,
      you: slot,
      yourPick: state.picks[slot],
      partnerPicked: Boolean(state.picks[slot === "A" ? "B" : "A"]),
      picks: state.revealed ? state.picks : null,
    };
  },
  winner(state) {
    return state.matchWinner;
  },
  finished(state) {
    return state.finished;
  },
};
