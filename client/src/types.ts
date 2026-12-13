export type Slot = "A" | "B";

export interface Profile {
  nickname: string;
  avatar: string;
  color: string;
  emoji: string;
}

export interface PlayerView extends Profile {
  slot: Slot;
  connected: boolean;
  adultConsent: boolean;
  isHost: boolean;
}

export interface ChatMessage {
  id: string;
  slot: Slot | "system";
  nickname: string;
  avatar: string;
  text: string;
  at: number;
  kind: "text" | "reaction" | "system";
}

export interface GameView {
  id: string;
  startedAt: number;
  finished: boolean;
  state: any;
}

export interface RoomView {
  code: string;
  theme: string;
  you: Slot;
  players: { A: PlayerView | null; B: PlayerView | null };
  game: GameView | null;
  scoreboard: Record<Slot, number>;
  chat: ChatMessage[];
  onlineCount: number;
  createdAt: number;
  lastActivity: number;
}

export type Ack =
  | { ok: true; [key: string]: any }
  | { ok: false; error: string; code?: string };

export interface Session {
  code: string;
  sessionId: string;
}

export interface GameAction {
  type: string;
  payload?: Record<string, any>;
}

export type CategoryId = "classic" | "couple" | "challenges" | "romantic" | "spicy";
