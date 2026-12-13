import { isMuted } from "./session";

type Kind = "click" | "pop" | "win" | "join" | "error" | "message";

let ctx: AudioContext | null = null;

const TONES: Record<Kind, { freq: number; duration: number; type?: OscillatorType; gain?: number }> = {
  click: { freq: 520, duration: 0.05, gain: 0.03 },
  pop: { freq: 660, duration: 0.09, gain: 0.04 },
  message: { freq: 780, duration: 0.07, gain: 0.035 },
  join: { freq: 880, duration: 0.18, gain: 0.05 },
  win: { freq: 660, duration: 0.35, gain: 0.06 },
  error: { freq: 220, duration: 0.16, gain: 0.04 },
};

export function playSound(kind: Kind) {
  if (isMuted()) return;
  if (typeof window === "undefined") return;
  try {
    ctx = ctx || new (window.AudioContext || (window as any).webkitAudioContext)();
    if (ctx.state === "suspended") void ctx.resume();
    const tone = TONES[kind];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = tone.type || "sine";
    osc.frequency.value = tone.freq;
    gain.gain.setValueAtTime(tone.gain ?? 0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + tone.duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + tone.duration);
    if (kind === "win") {
      const second = ctx.createOscillator();
      const secondGain = ctx.createGain();
      second.frequency.value = 990;
      secondGain.gain.setValueAtTime(0.05, ctx.currentTime + 0.12);
      secondGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.48);
      second.connect(secondGain);
      secondGain.connect(ctx.destination);
      second.start(ctx.currentTime + 0.12);
      second.stop(ctx.currentTime + 0.48);
    }
  } catch {
    /* audio is optional */
  }
}

export function buzz(pattern: number | number[] = 18) {
  if (isMuted()) return;
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      /* ignore */
    }
  }
}
