import { useCallback, useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { isMuted, setMuted } from "../lib/session";
import { playSound } from "../lib/sound";

const KEY = "twogether:intro-opened";
export const REPLAY_EVENT = "twogether:replay-intro";

const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Curtain() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined") return true;
    return sessionStorage.getItem(KEY) !== "1";
  });
  const [opening, setOpening] = useState(false);
  const [muted, setMutedState] = useState(isMuted());

  const open = useCallback(() => {
    if (opening) return;
    playSound("join");
    setOpening(true);
    sessionStorage.setItem(KEY, "1");
    window.setTimeout(() => setVisible(false), reduced() ? 60 : 1700);
  }, [opening]);

  useEffect(() => {
    if (!visible) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [visible, open]);

  useEffect(() => {
    const replay = () => {
      setOpening(false);
      setVisible(true);
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    };
    window.addEventListener(REPLAY_EVENT, replay);
    return () => window.removeEventListener(REPLAY_EVENT, replay);
  }, []);

  if (!visible) return null;

  const toggleMute = () => {
    const next = !muted;
    setMutedState(next);
    setMuted(next);
  };

  return (
    <div className={`curtain-shell ${opening ? "curtain-open" : ""}`} role="dialog" aria-label="Enter Twogether">
      <div className="curtain-rod" />
      <div className="curtain-knob" style={{ left: "-8px" }} />
      <div className="curtain-knob" style={{ right: "-8px" }} />

      <div className="curtain-panel curtain-left" />
      <div className="curtain-panel curtain-right" />
      <div className="curtain-valance" />

      <div className="curtain-content px-5">
        <div className="w-full max-w-lg text-center">
          <p className="font-pixel text-[9px] tracking-[0.25em] text-[#d7a45a] sm:text-[10px]">
            TONIGHT · PRIVATE ARCADE
          </p>

          <h1
            className="mt-6 font-pixel text-[30px] leading-[1.35] text-[#f6e8d7] sm:text-[46px]"
            style={{ textShadow: "0 4px 0 #3d0610, 0 0 26px rgba(215,164,90,0.55)" }}
          >
            TWO
            <span className="text-[#e8bf83]">GETHER</span>
          </h1>

          <p className="mx-auto mt-5 max-w-sm font-display text-sm text-[#f0d8c2]/85 sm:text-base">
            Your little world of games.
          </p>

          <button
            type="button"
            onClick={open}
            className="group mt-9 inline-flex items-center gap-3 rounded-[6px] border-2 border-[#d7a45a] bg-[#8b1427] px-6 py-4 font-pixel text-[10px] uppercase text-[#fdf1de] shadow-[0_6px_0_#3d0610,0_0_40px_rgba(215,164,90,0.35)] transition hover:-translate-y-0.5 hover:bg-[#b51e35] hover:shadow-[0_8px_0_#3d0610,0_0_50px_rgba(215,164,90,0.5)] active:translate-y-1 active:shadow-[0_2px_0_#3d0610] sm:text-xs"
          >
            <span className="inline-block h-2 w-2 bg-[#d7a45a]" aria-hidden />
            OPEN TWOGETHER
            <span className="inline-block h-2 w-2 bg-[#d7a45a]" aria-hidden />
          </button>

          <p className="mt-4 text-[11px] text-[#f0d8c2]/60">Tap to enter your world.</p>

          <div className="mt-8 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={toggleMute}
              className="inline-flex items-center gap-2 rounded-[4px] border border-[#d7a45a]/40 px-3 py-2 text-[11px] font-semibold text-[#f0d8c2]/80 transition hover:border-[#d7a45a] hover:text-[#f6e8d7]"
              aria-pressed={muted}
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              {muted ? "Sound off" : "Sound on"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
