import { useEffect, useRef } from "react";

type Mote = { x: number; y: number; size: number; vy: number; vx: number; a: number; gold: boolean };

const reduceMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Cabinet({ side }: { side: "left" | "right" }) {
  return (
    <svg
      className={`scene-arcade scene-arcade-${side}`}
      viewBox="0 0 120 220"
      fill="none"
      aria-hidden
    >
      <rect x="12" y="8" width="96" height="204" rx="4" fill="#3d0610" stroke="#650d19" strokeWidth="3" />
      <rect x="20" y="18" width="80" height="62" rx="3" fill="#160609" stroke="#8b1427" strokeWidth="2" />
      <rect x="27" y="25" width="66" height="48" fill="#2b0710" />
      <rect x="34" y="34" width="10" height="10" fill="#b51e35" />
      <rect x="48" y="34" width="10" height="10" fill="#d7a45a" />
      <rect x="62" y="44" width="10" height="10" fill="#b51e35" />
      <rect x="76" y="34" width="10" height="10" fill="#650d19" />
      <rect x="34" y="56" width="10" height="10" fill="#d7a45a" />
      <rect x="62" y="60" width="10" height="10" fill="#d7a45a" />
      <rect x="20" y="92" width="80" height="16" rx="3" fill="#650d19" />
      <rect x="26" y="96" width="12" height="8" fill="#b51e35" />
      <circle cx="48" cy="100" r="4" fill="#d7a45a" />
      <rect x="58" y="96" width="14" height="8" fill="#3d0610" />
      <circle cx="80" cy="100" r="4" fill="#b51e35" />
      <rect x="26" y="118" width="68" height="52" rx="3" fill="#23070c" stroke="#650d19" strokeWidth="2" />
      <path d="M30 160l14-18 10 12 8-8 12 14" stroke="#8b1427" strokeWidth="2" fill="none" />
      <rect x="24" y="180" width="72" height="14" rx="2" fill="#3d0610" />
      <rect x="30" y="184" width="6" height="6" fill="#b51e35" />
      <rect x="42" y="184" width="6" height="6" fill="#d7a45a" />
      <rect x="54" y="184" width="6" height="6" fill="#650d19" />
      <rect x="6" y="204" width="108" height="8" rx="2" fill="#23070c" />
    </svg>
  );
}

export function ArcadeRoom() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let motes: Mote[] = [];
    let raf = 0;
    let last = 0;

    const build = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * scale);
      canvas.height = Math.floor(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);

      const count = Math.min(46, Math.max(14, Math.round((width * height) / 38000)));
      motes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() > 0.7 ? 3 : 2,
        vy: -(6 + Math.random() * 12),
        vx: (Math.random() - 0.5) * 5,
        a: 0.2 + Math.random() * 0.5,
        gold: Math.random() > 0.45,
      }));
    };

    const draw = (delta: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const mote of motes) {
        if (!reduceMotion()) {
          mote.x += (mote.vx * delta) / 1000;
          mote.y += (mote.vy * delta) / 1000;
          if (mote.y < -10) {
            mote.y = height + 10;
            mote.x = Math.random() * width;
          }
          if (mote.x < -10) mote.x = width + 10;
          if (mote.x > width + 10) mote.x = -10;
        }
        ctx.fillStyle = mote.gold
          ? `rgba(215, 164, 90, ${mote.a})`
          : `rgba(246, 232, 215, ${mote.a * 0.7})`;
        ctx.fillRect(Math.round(mote.x), Math.round(mote.y), mote.size, mote.size);
      }
    };

    const loop = (time: number) => {
      const delta = Math.min(time - last, 48);
      last = time;
      draw(delta);
      raf = window.requestAnimationFrame(loop);
    };

    build();
    if (reduceMotion()) draw(0);
    else raf = window.requestAnimationFrame(loop);

    let timer = 0;
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        build();
        if (reduceMotion()) draw(0);
      }, 200);
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(timer);
      window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="scene" aria-hidden>
      <div className="scene-velvet" />
      <div className="scene-lights" />
      <div className="scene-floor" />
      <Cabinet side="left" />
      <Cabinet side="right" />
      <canvas ref={canvasRef} className="scene-canvas" />
      <div className="scene-grain" />
      <div className="scene-vignette" />
    </div>
  );
}
