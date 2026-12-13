import type { ActionResult, GameModule, Slot } from "../types";
import { cleanMultiLine, cleanText } from "../utils/validate";
import { DECKS, type Deck } from "./decks";

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const normalize = (value: unknown) =>
  String(value ?? "").toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();

const cardOf = (state: any) => state.cards[state.round - 1];

const computeWinner = (state: any): Slot | "draw" | null => {
  if (state.scores.A === state.scores.B) return "draw";
  return state.scores.A > state.scores.B ? "A" : "B";
};

function initialState(deckId: string, names: Record<Slot, string>, customCards: string[] = []) {
  const deck: Deck | undefined = DECKS[deckId];
  if (!deck) throw new Error("Unknown deck");
  const extras = customCards.map((text) => ({ text }));
  const all = shuffle([...deck.cards, ...extras]);
  return {
    deckId,
    title: deck.title,
    mode: deck.mode,
    scoring: deck.scoring,
    spicy: Boolean(deck.spicy),
    round: 1,
    total: all.length,
    cards: all,
    answers: { A: null as any, B: null as any },
    reveal: false,
    turn: "A" as Slot,
    target: "A" as Slot,
    scores: { A: 0, B: 0 } as Record<Slot, number>,
    names,
    history: [] as { card: string; answers: any; points: any }[],
    customAdded: 0,
    finished: false,
    winner: null as Slot | "draw" | null,
  };
}

function afterReveal(state: any) {
  if (state.round >= state.total) {
    state.finished = true;
    state.winner = computeWinner(state);
  }
}

function advance(state: any) {
  if (state.round >= state.total) {
    state.finished = true;
    state.winner = computeWinner(state);
    return;
  }
  state.round += 1;
  state.answers = { A: null, B: null };
  state.reveal = false;
  state.turn = state.turn === "A" ? "B" : "A";
  state.target = state.round % 2 === 1 ? "A" : "B";
}

const prompts: GameModule = {
  id: "prompts",
  init(ctx) {
    const deckId = String(ctx.options?.deckId || "");
    const custom = Array.isArray(ctx.options?.customCards)
      ? ctx.options.customCards
          .map((c: unknown) => cleanText(c, 160))
          .filter((c: string) => c.length > 3)
          .slice(0, 8)
      : [];
    return initialState(deckId, ctx.names, custom);
  },
  action(state, action, slot): ActionResult {
    if (action.type === "restart") {
      Object.assign(
        state,
        initialState(state.deckId, state.names, []),
      );
      return { ok: true };
    }
    if (state.finished) return { ok: false, error: "This game is over. Play again?" };

    if (action.type === "add-card") {
      if (state.customAdded >= 5) return { ok: false, error: "Custom card limit reached for this game." };
      const text = cleanText(action.payload?.text, 160);
      if (text.length < 4) return { ok: false, error: "Write a longer custom card." };
      state.cards.push({ text: `Custom — ${text}` });
      state.total = state.cards.length;
      state.customAdded += 1;
      return { ok: true };
    }

    if (action.type === "answer") {
      if (state.reveal) return { ok: false, error: "Answers are already revealed." };
      if (state.mode === "turn") return { ok: false, error: "Use done or skip." };
      const card = cardOf(state);
      const guesser: Slot = state.target === "A" ? "B" : "A";

      if (state.mode === "guess") {
        if (slot === state.target) {
          if (state.answers.A !== null || state.answers.B !== null) {
            return { ok: false, error: "Your answer is already saved." };
          }
          const truth = cleanText(action.payload?.value, 240);
          if (!truth) return { ok: false, error: "Write your answer." };
          state.answers[slot] = truth;
          return { ok: true };
        }
        if (!state.answers[state.target]) return { ok: false, error: "Wait for your partner's answer." };
        if (state.answers[slot]) return { ok: false, error: "You already guessed." };
        const guess = cleanText(action.payload?.value, 240);
        if (!guess) return { ok: false, error: "Write your guess." };
        state.answers[slot] = guess;
        state.reveal = true;
        if (normalize(state.answers.A) === normalize(state.answers.B)) state.scores[guesser] += 1;
        afterReveal(state);
        return { ok: true };
      }

      if (state.answers[slot] !== null) return { ok: false, error: "You already answered. Wait for your partner." };

      if (state.mode === "choice") {
        const index = Number(action.payload?.value);
        if (!card?.options || !Number.isInteger(index) || index < 0 || index >= card.options.length) {
          return { ok: false, error: "Pick an option." };
        }
        state.answers[slot] = index;
      } else if (state.mode === "vote") {
        const value = action.payload?.value;
        if (value !== "A" && value !== "B") return { ok: false, error: "Pick a partner." };
        state.answers[slot] = value;
      } else if (state.mode === "text") {
        const text = cleanMultiLine(action.payload?.value, 280);
        if (!text) return { ok: false, error: "Write an answer." };
        state.answers[slot] = text;
      } else {
        return { ok: false, error: "Unknown game mode." };
      }

      if (state.answers.A !== null && state.answers.B !== null) {
        state.reveal = true;
        const points = { A: 0, B: 0 };
        if (state.scoring === "match" && state.answers.A === state.answers.B) {
          state.scores.A += 1;
          state.scores.B += 1;
          points.A += 1;
          points.B += 1;
        }
        if (state.scoring === "correct" && card?.options) {
          const correct = Number(card.correct);
          (["A", "B"] as Slot[]).forEach((s) => {
            if (state.answers[s] === correct) {
              state.scores[s] += 1;
              points[s] += 1;
            }
          });
        }
        state.history.push({
          card: card.text,
          answers: { A: state.answers.A, B: state.answers.B, options: card.options ?? null },
          points,
        });
        afterReveal(state);
      }
      return { ok: true, finished: state.finished, winner: state.winner };
    }

    if (action.type === "done" || action.type === "skip") {
      if (state.mode !== "turn") return { ok: false, error: "Not a turn card." };
      if (state.turn !== slot) return { ok: false, error: "Wait for your turn." };
      const card = cardOf(state);
      if (action.type === "done") state.scores[slot] += 1;
      state.history.push({
        card: card.text,
        answers: { slot, done: action.type === "done" },
        points: { [slot]: action.type === "done" ? 1 : 0 },
      });
      advance(state);
      return { ok: true, finished: state.finished, winner: state.winner };
    }

    if (action.type === "skip-round") {
      if (state.mode === "turn") return { ok: false, error: "Use the skip button on this card." };
      if (state.reveal) return { ok: false, error: "This card is already finished." };
      const card = cardOf(state);
      state.reveal = true;
      state.history.push({ card: card.text, answers: { skipped: true }, points: { A: 0, B: 0 } });
      afterReveal(state);
      return { ok: true, finished: state.finished, winner: state.winner };
    }

    if (action.type === "next") {
      if (state.mode === "turn") return { ok: false, error: "The card ends when it is done or skipped." };
      if (!state.reveal) return { ok: false, error: "Reveal the answers first." };
      advance(state);
      return { ok: true, finished: state.finished, winner: state.winner };
    }

    return { ok: false, error: "Unknown action." };
  },
  view(state, slot) {
    const partner: Slot = slot === "A" ? "B" : "A";
    const card = cardOf(state);
    return {
      deckId: state.deckId,
      title: state.title,
      mode: state.mode,
      scoring: state.scoring,
      spicy: state.spicy,
      round: state.round,
      total: state.total,
      card,
      answers: state.reveal ? state.answers : { [slot]: state.answers[slot] },
      yourAnswer: state.answers[slot],
      partnerAnswered: state.answers[partner] !== null,
      reveal: state.reveal,
      turn: state.turn,
      target: state.target,
      guesser: state.target === "A" ? "B" : "A",
      names: state.names,
      scores: state.scores,
      history: state.history.slice(-5),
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

export default prompts;
