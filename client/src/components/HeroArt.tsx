import { motion } from "framer-motion";

const FLOATERS = [
  { emoji: "⭕", x: "2%", y: "12%", delay: 0 },
  { emoji: "🎲", x: "86%", y: "8%", delay: 0.6 },
  { emoji: "💌", x: "8%", y: "76%", delay: 1.2 },
  { emoji: "🌶️", x: "82%", y: "72%", delay: 1.8 },
];

export function HeroArt() {
  return (
    <div className="relative mx-auto h-[320px] w-full max-w-md sm:h-[380px]" aria-hidden>
      <div className="absolute inset-0 rounded-[40px] bg-gradient-to-br from-violet-600/30 via-fuchsia-500/20 to-indigo-600/20 blur-2xl" />

      <motion.div
        className="absolute left-1/2 top-1/2 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-60 sm:w-60"
        style={{
          background: "conic-gradient(from 90deg, #8b5cf6, #ec4899, #f0abfc, #8b5cf6)",
          boxShadow: "0 0 90px rgba(236,72,153,0.45)",
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
      >
        <div className="absolute inset-[3px] rounded-full bg-[#0d0720]/90 backdrop-blur" />
      </motion.div>

      <div className="absolute left-1/2 top-1/2 grid h-40 w-40 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-white/5 text-center backdrop-blur sm:h-48 sm:w-48">
        <div>
          <div className="mx-auto mb-2 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-pink-500 text-2xl shadow-glow">
            🎮
          </div>
          <p className="font-display text-xs font-bold uppercase tracking-[0.25em] text-white/70">Cuble</p>
          <p className="mt-1 text-[11px] text-white/50">room of two</p>
        </div>
      </div>

      <motion.div
        className="absolute left-0 top-16 flex items-center gap-2 rounded-2xl border border-white/15 bg-[#160c2b]/90 p-2.5 pr-4 shadow-soft backdrop-blur"
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-violet-400 to-purple-700 text-xl">🦊</span>
        <div>
          <p className="text-xs font-bold text-white">Luna</p>
          <p className="flex items-center gap-1 text-[10px] text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> online
          </p>
        </div>
      </motion.div>

      <motion.div
        className="absolute bottom-12 right-0 flex items-center gap-2 rounded-2xl border border-white/15 bg-[#160c2b]/90 p-2.5 pr-4 shadow-soft backdrop-blur"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
      >
        <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-rose-400 to-pink-600 text-xl">🐼</span>
        <div>
          <p className="text-xs font-bold text-white">Milo</p>
          <p className="flex items-center gap-1 text-[10px] text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> online
          </p>
        </div>
      </motion.div>

      <motion.div
        className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-fuchsia-300/30 bg-fuchsia-500/15 px-4 py-1.5 text-[11px] font-semibold text-fuchsia-100 backdrop-blur"
        animate={{ scale: [1, 1.04, 1] }}
        transition={{ duration: 3.4, repeat: Infinity }}
      >
        💜 2 hearts connected
      </motion.div>

      {FLOATERS.map((item) => (
        <motion.span
          key={item.emoji}
          className="absolute text-2xl opacity-80"
          style={{ left: item.x, top: item.y }}
          animate={{ y: [0, -14, 0], rotate: [0, 8, -4, 0] }}
          transition={{ duration: 6 + item.delay, repeat: Infinity, ease: "easeInOut", delay: item.delay }}
        >
          {item.emoji}
        </motion.span>
      ))}
    </div>
  );
}
