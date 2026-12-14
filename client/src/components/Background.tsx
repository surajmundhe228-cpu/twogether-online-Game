import { useEffect, useRef } from "react";

type Star = { x: number; y: number; r: number; a: number; tw: number };
type Mote = { x: number; y: number; r: number; vx: number; vy: number; a: number; hue: number };
type Streak = { x: number; y: number; len: number; speed: number; a: number };

const reduceMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Background() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    let motes: Mote[] = [];
    let streaks: Streak[] = [];
    let raf = 0;
    let last = 0;

    const dpr = () => Math.min(window.devicePixelRatio || 1, 1.75);

    const build = () => {
      const scale = dpr();
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * scale);
      canvas.height = Math.floor(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);

      const area = width * height;
      const starCount = Math.round(Math.min(150, Math.max(45, area / 14000)));
      const moteCount = Math.round(Math.min(60, Math.max(18, area / 34000)));

      stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.1 + 0.3,
        a: Math.random() * 0.5 + 0.12,
        tw: Math.random() * Math.PI * 2,
      }));

      motes = Array.from({ length: moteCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.8 + 0.6,
        vx: (Math.random() - 0.5) * 7,
        vy: -Math.random() * 9 - 2,
        a: Math.random() * 0.35 + 0.1,
        hue: Math.random() > 0.5 ? 268 : 328,
      }));

      streaks = Array.from({ length: width < 640 ? 1 : 3 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height * 0.7,
        len: 120 + Math.random() * 180,
        speed: 26 + Math.random() * 30,
        a: 0,
      }));
    };

    const draw = (delta: number, clock: number) => {
      ctx.clearRect(0, 0, width, height);

      for (const star of stars) {
        const alpha = reduceMotion() ? star.a : star.a * (0.6 + 0.4 * Math.sin(clock * 0.0012 + star.tw));
        ctx.beginPath();
        ctx.fillStyle = `rgba(232, 226, 255, ${alpha.toFixed(3)})`;
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const mote of motes) {
        if (!reduceMotion()) {
          mote.x += (mote.vx * delta) / 1000;
          mote.y += (mote.vy * delta) / 1000;
          if (mote.y < -20) mote.y = height + 20;
          if (mote.x < -20) mote.x = width + 20;
          if (mote.x > width + 20) mote.x = -20;
        }
        const grad = ctx.createRadialGradient(mote.x, mote.y, 0, mote.x, mote.y, mote.r * 9);
        grad.addColorStop(0, `hsla(${mote.hue}, 92%, 78%, ${mote.a})`);
        grad.addColorStop(1, "hsla(268, 92%, 78%, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(mote.x, mote.y, mote.r * 9, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduceMotion()) {
        for (const streak of streaks) {
          streak.x += (streak.speed * delta) / 1000;
          streak.a = Math.min(streak.a + delta * 0.00018, 0.22);
          if (streak.x - streak.len > width) {
            streak.x = -streak.len;
            streak.y = Math.random() * height * 0.8;
            streak.a = 0;
          }
          const grad = ctx.createLinearGradient(streak.x - streak.len, streak.y, streak.x, streak.y);
          grad.addColorStop(0, "rgba(157, 123, 255, 0)");
          grad.addColorStop(1, `rgba(255, 176, 220, ${streak.a})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(streak.x - streak.len, streak.y);
          ctx.lineTo(streak.x, streak.y);
          ctx.stroke();
        }
      }
    };

    const loop = (time: number) => {
      const delta = Math.min(time - last, 48);
      last = time;
      draw(delta, time);
      raf = window.requestAnimationFrame(loop);
    };

    build();
    if (reduceMotion()) {
      draw(0, 0);
    } else {
      raf = window.requestAnimationFrame(loop);
    }

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        build();
        if (reduceMotion()) draw(0, 0);
      }, 220);
    };

    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(resizeTimer);
      window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="scene" aria-hidden>
      <div className="scene-grid" />
      <div className="scene-aurora scene-aurora-a" />
      <div className="scene-aurora scene-aurora-b" />
      <div className="scene-aurora scene-aurora-c" />
      <canvas ref={canvasRef} className="scene-canvas" />
      <div className="scene-grain" />
      <div className="scene-vignette" />
    </div>
  );
}
