import type { GameModule } from "../types";
import { tictactoe } from "./tictactoe";
import { connect4 } from "./connect4";
import { rps } from "./rps";
import { chess } from "./chess";
import { checkers } from "./checkers";
import { battleship } from "./battleship";
import { memory } from "./memory";
import { drawguess } from "./drawguess";
import { twotruths } from "./twotruths";
import prompts from "./prompts";
import { DECKS } from "./decks";

export const PROMPT_GAME_IDS = new Set(Object.keys(DECKS));

export const GAME_LABELS: Record<string, string> = {
  tictactoe: "Tic-Tac-Toe",
  connect4: "Connect Four",
  rps: "Rock Paper Scissors",
  chess: "Chess",
  checkers: "Checkers",
  battleship: "Battleship",
  memory: "Memory Challenge",
  drawguess: "Draw and Guess",
  "two-truths": "Two Truths and a Lie",
  ...Object.fromEntries(Object.values(DECKS).map((deck) => [deck.id, deck.title])),
};

export function gameLabel(id: string) {
  return GAME_LABELS[id] ?? id.replace(/-/g, " ");
}

export const SPICY_GAME_IDS = new Set(
  Object.values(DECKS).filter((d) => d.spicy).map((d) => d.id),
);

const direct: GameModule[] = [tictactoe, connect4, rps, chess, checkers, battleship, memory, drawguess, twotruths];

export function getGame(id: string): GameModule | null {
  const found = direct.find((g) => g.id === id);
  if (found) return found;
  if (PROMPT_GAME_IDS.has(id)) return prompts;
  return null;
}

/** Every id the server can start. Used to validate game:start. */
export const PLAYABLE_IDS = new Set<string>([...direct.map((g) => g.id), ...PROMPT_GAME_IDS]);

export function startGame(id: string, options: Record<string, any> = {}) {
  const engine = getGame(id);
  if (!engine) return null;
  return engine;
}
