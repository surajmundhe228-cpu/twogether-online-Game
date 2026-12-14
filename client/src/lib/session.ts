import type { Profile, Session } from "../types";

const SESSION_KEY = "twogether:session";
const PROFILE_KEY = "twogether:profile";
const ADULT_KEY = "twogether:adult-ok";
const CUSTOM_KEY = "twogether:custom-cards";
const MUTE_KEY = "twogether:muted";

export function getSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed?.code === "string" && typeof parsed?.sessionId === "string") return parsed;
    return null;
  } catch {
    return null;
  }
}

export function setSession(session: Session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function getProfile(): Partial<Profile> | null {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
  } catch {
    return null;
  }
}

export function saveProfile(profile: Profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export function adultOk(): boolean {
  return sessionStorage.getItem(ADULT_KEY) === "1";
}

export function setAdultOk(value: boolean) {
  if (value) sessionStorage.setItem(ADULT_KEY, "1");
  else sessionStorage.removeItem(ADULT_KEY);
}

export interface CustomCard {
  id: string;
  text: string;
}

export function getCustomCards(): CustomCard[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(CUSTOM_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((c) => typeof c?.text === "string").slice(0, 20) : [];
  } catch {
    return [];
  }
}

export function saveCustomCards(cards: CustomCard[]) {
  localStorage.setItem(CUSTOM_KEY, JSON.stringify(cards.slice(0, 20)));
}

export function isMuted(): boolean {
  return localStorage.getItem(MUTE_KEY) === "1";
}

export function setMuted(value: boolean) {
  localStorage.setItem(MUTE_KEY, value ? "1" : "0");
}
