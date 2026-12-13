import type { Profile } from "../types";

export const AVATARS = [
  "cat", "fox", "panda", "bunny", "bear", "penguin", "koala", "tiger",
  "lion", "frog", "unicorn", "robot", "alien", "ghost", "pumpkin", "crown",
];
export const AVATAR_EMOJI: Record<string, string> = {
  cat: "🐱", fox: "🦊", panda: "🐼", bunny: "🐰", bear: "🐻", penguin: "🐧",
  koala: "🐨", tiger: "🐯", lion: "🦁", frog: "🐸", unicorn: "🦄", robot: "🤖",
  alien: "👽", ghost: "👻", pumpkin: "🎃", crown: "👑",
};
export const COLORS = ["rose", "violet", "sky", "mint", "amber", "coral"];
export const EMOJIS = ["💜", "💖", "✨", "🌸", "🎮", "🔥", "🌙", "🍀", "🫶", "🎉"];
export const THEMES = ["midnight", "rosewood", "aurora"];

export const cleanText = (value: unknown, max: number): string =>
  typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";

export const cleanMultiLine = (value: unknown, max: number): string =>
  typeof value === "string" ? value.replace(/\r/g, "").trim().slice(0, max) : "";

export function parseProfile(input: any): { ok: true; profile: Profile } | { ok: false; error: string } {
  if (!input || typeof input !== "object") return { ok: false, error: "Profile is missing." };
  const nickname = cleanText(input.nickname, 18);
  if (nickname.length < 2) return { ok: false, error: "Nickname must have at least 2 characters." };
  const avatar = AVATARS.includes(input.avatar) ? input.avatar : "cat";
  const color = COLORS.includes(input.color) ? input.color : "violet";
  const emoji = EMOJIS.includes(input.emoji) ? input.emoji : "💜";
  return { ok: true, profile: { nickname, avatar, color, emoji } };
}

export function isRoomCode(value: unknown): value is string {
  return typeof value === "string" && /^[A-Z0-9]{6}$/.test(value);
}

export function safePayload(value: unknown): Record<string, any> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, any>) : {};
}
