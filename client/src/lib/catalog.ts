import type { CategoryId } from "../types";

export type { CategoryId };

export type Engine =
  | "tictactoe"
  | "connect4"
  | "rps"
  | "chess"
  | "checkers"
  | "battleship"
  | "memory"
  | "drawguess"
  | "two-truths"
  | "prompts";

export interface GameMeta {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: CategoryId;
  minutes: string;
  emoji: string;
  gradient: string;
  art: string;
  engine: Engine;
  spicy?: boolean;
}

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  blurb: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: "classic", label: "Classic Arcade", blurb: "Timeless two-player battles." },
  { id: "couple", label: "Couple Games", blurb: "Find out how well you know each other." },
  { id: "challenges", label: "Fun Challenges", blurb: "Laugh, dare and create together." },
  { id: "romantic", label: "Romantic Games", blurb: "Slow down and feel close." },
  { id: "spicy", label: "18+ Spicy Room", blurb: "Flirty games for consenting adults." },
];

const RAW_GAMES: Omit<GameMeta, "art">[] = [
  {
    id: "tictactoe", name: "Tic-Tac-Toe", tagline: "Three in a row",
    description: "Classic X and O. Fast rounds, live moves and a score that follows you.",
    category: "classic", minutes: "1–2 min", emoji: "⭕", gradient: "from-violet-500/30 via-fuchsia-500/20 to-indigo-500/30", engine: "tictactoe",
  },
  {
    id: "connect4", name: "Connect Four", tagline: "Four discs, one win",
    description: "Drop discs, block traps and connect four before your partner does.",
    category: "classic", minutes: "3–6 min", emoji: "🔴", gradient: "from-amber-400/30 via-rose-500/20 to-purple-500/30", engine: "connect4",
  },
  {
    id: "rps", name: "Rock Paper Scissors", tagline: "Secrets, then reveal",
    description: "Pick in secret. Reveal together. Best of three or best of five.",
    category: "classic", minutes: "1–3 min", emoji: "✊", gradient: "from-sky-400/30 via-violet-500/20 to-fuchsia-500/30", engine: "rps",
  },
  {
    id: "chess", name: "Chess", tagline: "The quiet duel",
    description: "Full legal-move validation, checks, checkmate and draw detection.",
    category: "classic", minutes: "10–30 min", emoji: "♟️", gradient: "from-slate-400/25 via-violet-500/20 to-rose-500/20", engine: "chess",
  },
  {
    id: "checkers", name: "Checkers", tagline: "Jump and crown",
    description: "Classic draughts. Jumps are required, kings rule the board and the last piece wins.",
    category: "classic", minutes: "5–15 min", emoji: "⚪", gradient: "from-red-500/30 via-rose-500/20 to-amber-500/25", engine: "checkers",
  },
  {
    id: "battleship", name: "Battleship", tagline: "Hunt the hidden fleet",
    description: "Place five ships, then call shots until one fleet goes down.",
    category: "classic", minutes: "5–12 min", emoji: "🚢", gradient: "from-cyan-400/25 via-blue-500/20 to-indigo-500/30", engine: "battleship",
  },

  {
    id: "know-me", name: "How Well Do You Know Me?", tagline: "Guess their answer",
    description: "One of you answers a personal question. The other tries to match it.",
    category: "couple", minutes: "5–8 min", emoji: "🧠", gradient: "from-fuchsia-500/30 via-pink-500/20 to-rose-400/25", engine: "prompts",
  },
  {
    id: "likely-to", name: "Who Is More Likely To?", tagline: "Point at each other",
    description: "Funny scenarios. You both pick a person, then see if you agree.",
    category: "couple", minutes: "5 min", emoji: "👉", gradient: "from-rose-400/30 via-fuchsia-500/20 to-violet-500/25", engine: "prompts",
  },
  {
    id: "guess-my-answer", name: "Guess My Answer", tagline: "Read my mind",
    description: "A prompt, a private answer and a guess. Points for real matches.",
    category: "couple", minutes: "5–8 min", emoji: "🔮", gradient: "from-violet-500/30 via-purple-500/20 to-sky-400/25", engine: "prompts",
  },
  {
    id: "couple-trivia", name: "Couple Trivia", tagline: "Quiz night for two",
    description: "Multiple-choice trivia about love, habits and healthy relationships.",
    category: "couple", minutes: "5 min", emoji: "📚", gradient: "from-amber-400/25 via-orange-500/20 to-rose-500/25", engine: "prompts",
  },
  {
    id: "finish-sentence", name: "Finish My Sentence", tagline: "Say the rest",
    description: "Fill in the blank, reveal together and enjoy the surprises.",
    category: "couple", minutes: "4–6 min", emoji: "✍️", gradient: "from-pink-400/30 via-fuchsia-500/20 to-purple-500/25", engine: "prompts",
  },
  {
    id: "memory", name: "Memory Challenge", tagline: "Remember the emojis",
    description: "A sequence appears for a few seconds. Type it back. Highest score wins.",
    category: "couple", minutes: "3–5 min", emoji: "✨", gradient: "from-teal-400/25 via-sky-500/20 to-violet-500/25", engine: "memory",
  },

  {
    id: "truth-or-dare", name: "Truth or Dare", tagline: "No hiding now",
    description: "Warm-up cards for truths and playful dares. Skip anything you like.",
    category: "challenges", minutes: "10–15 min", emoji: "🎭", gradient: "from-orange-400/25 via-rose-500/25 to-purple-500/25", engine: "prompts",
  },
  {
    id: "never-have-i-ever", name: "Never Have I Ever", tagline: "Confess and compare",
    description: "Both answer at the same moment. Matches give both of you a point.",
    category: "challenges", minutes: "5–10 min", emoji: "🙈", gradient: "from-fuchsia-400/25 via-pink-500/20 to-amber-400/20", engine: "prompts",
  },
  {
    id: "would-you-rather", name: "Would You Rather?", tagline: "Two tempting options",
    description: "Pick secretly, reveal together and see if your hearts agree.",
    category: "challenges", minutes: "5 min", emoji: "🤔", gradient: "from-lime-400/20 via-emerald-500/20 to-cyan-400/25", engine: "prompts",
  },
  {
    id: "two-truths", name: "Two Truths and a Lie", tagline: "Spot the fib",
    description: "Write three statements, hide one lie and let your partner hunt it down.",
    category: "challenges", minutes: "5–8 min", emoji: "🕵️", gradient: "from-indigo-400/25 via-violet-500/20 to-rose-400/25", engine: "two-truths",
  },
  {
    id: "drawguess", name: "Draw and Guess", tagline: "Terrible art, real fun",
    description: "One draws a secret word on the shared canvas. The other guesses.",
    category: "challenges", minutes: "5–10 min", emoji: "🎨", gradient: "from-rose-400/25 via-orange-400/20 to-amber-300/20", engine: "drawguess",
  },
  {
    id: "emoji-story", name: "Emoji Story Challenge", tagline: "Six emojis, one story",
    description: "Get a random emoji set and write the weirdest little story you can.",
    category: "challenges", minutes: "5 min", emoji: "🐙", gradient: "from-yellow-400/25 via-lime-400/20 to-teal-400/20", engine: "prompts",
  },

  {
    id: "love-language", name: "Love Language Quiz", tagline: "How you feel loved",
    description: "Answer side by side and discover where your affection styles meet.",
    category: "romantic", minutes: "4 min", emoji: "💝", gradient: "from-pink-500/30 via-rose-400/20 to-fuchsia-400/25", engine: "prompts",
  },
  {
    id: "first-impression", name: "First Impression Challenge", tagline: "Back to the start",
    description: "Revisit the first meeting and the little details you still remember.",
    category: "romantic", minutes: "5 min", emoji: "🌸", gradient: "from-rose-300/30 via-pink-400/20 to-purple-400/25", engine: "prompts",
  },
  {
    id: "memory-lane", name: "Memory Lane", tagline: "Our story, retold",
    description: "Trade memories, test each other and keep the good ones close.",
    category: "romantic", minutes: "6 min", emoji: "📸", gradient: "from-amber-300/25 via-rose-400/20 to-violet-400/25", engine: "prompts",
  },
  {
    id: "compliment-battle", name: "Compliment Battle", tagline: "Kind words, high stakes",
    description: "Take turns giving compliments. Sincere, silly or poetic — all count.",
    category: "romantic", minutes: "5 min", emoji: "🌹", gradient: "from-red-400/25 via-pink-500/25 to-violet-500/20", engine: "prompts",
  },
  {
    id: "date-night", name: "Virtual Date Night", tagline: "A whole evening, guided",
    description: "A gentle sequence of activities, talk prompts and tiny challenges.",
    category: "romantic", minutes: "20–30 min", emoji: "🕯️", gradient: "from-orange-300/25 via-rose-400/20 to-purple-400/25", engine: "prompts",
  },

  {
    id: "spicy-truth-or-dare", name: "Spicy Truth or Dare", tagline: "For grown-up nights",
    description: "Flirty truths and playful dares. Every card can be skipped, no pressure.",
    category: "spicy", minutes: "10–20 min", emoji: "🌶️", gradient: "from-rose-600/40 via-red-500/25 to-fuchsia-600/30", engine: "prompts", spicy: true,
  },
  {
    id: "intimacy", name: "Intimacy Questions", tagline: "Closer, honestly",
    description: "Gentle prompts about closeness, boundaries and what feels good.",
    category: "spicy", minutes: "10 min", emoji: "🫶", gradient: "from-pink-600/35 via-rose-500/25 to-purple-600/30", engine: "prompts", spicy: true,
  },
  {
    id: "flirty-wyr", name: "Flirty Would You Rather", tagline: "Pick your fantasy",
    description: "Two playful options each round. Reveal together and compare.",
    category: "spicy", minutes: "8 min", emoji: "😘", gradient: "from-fuchsia-600/35 via-pink-500/25 to-rose-500/30", engine: "prompts", spicy: true,
  },
  {
    id: "fantasy", name: "Fantasy Conversation Cards", tagline: "Dream out loud",
    description: "Romantic what-ifs and wishes to share. Details stay between you two.",
    category: "spicy", minutes: "10–15 min", emoji: "🌙", gradient: "from-purple-700/40 via-fuchsia-600/25 to-rose-500/25", engine: "prompts", spicy: true,
  },
  {
    id: "dare-roulette", name: "Dare Roulette", tagline: "Spin, accept or skip",
    description: "Random flirty dares. Both players can accept, skip or stop at any time.",
    category: "spicy", minutes: "8 min", emoji: "🎡", gradient: "from-red-600/35 via-rose-500/25 to-orange-500/25", engine: "prompts", spicy: true,
  },
];

export const GAMES: GameMeta[] = RAW_GAMES.map((game) => ({
  ...game,
  art: `/art/${game.id}.webp`,
}));

export const HERO_ART = "/hero.webp";

export const GAME_MAP: Record<string, GameMeta> = Object.fromEntries(GAMES.map((g) => [g.id, g]));

export const gamesByCategory = (category: CategoryId) => GAMES.filter((g) => g.category === category);

export const categoryLabel = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)?.label ?? id;
