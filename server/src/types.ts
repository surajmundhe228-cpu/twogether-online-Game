export type Slot = "A" | "B";

export interface Profile {
  nickname: string;
  avatar: string;
  color: string;
  emoji: string;
}

export interface Player extends Profile {
  slot: Slot;
  sessionId: string;
  socketId: string | null;
  connected: boolean;
  lastSeen: number;
  adultConsent: boolean;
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

export interface GameInstance {
  id: string;
  state: any;
  startedAt: number;
  finished: boolean;
  scoreApplied: boolean;
}

export interface Room {
  id: string;
  code: string;
  createdAt: number;
  lastActivity: number;
  theme: string;
  players: Partial<Record<Slot, Player>>;
  game: GameInstance | null;
  chat: ChatMessage[];
  scoreboard: Record<Slot, number>;
  lastChatClear: number;
}

export type ActionResult =
  | { ok: true; finished?: boolean; winner?: Slot | "draw" | null }
  | { ok: false; error: string };

export interface GameModule {
  id: string;
  init(ctx: { players: Slot[]; names: Record<Slot, string>; options?: any }): any;
  action(state: any, action: { type: string; payload?: any }, slot: Slot): ActionResult;
  view(state: any, slot: Slot): any;
  winner(state: any): Slot | "draw" | null;
  finished(state: any): boolean;
}

export const OTHER: Record<Slot, Slot> = { A: "B", B: "A" };
