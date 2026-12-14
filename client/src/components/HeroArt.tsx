import { motion } from "framer-motion";
import { Radio, Sparkles } from "lucide-react";
import { Avatar } from "./Avatar";
import { HERO_ART } from "../lib/catalog";

export function HeroArt() {
  return (
    <div className="relative mx-auto w-full max-w-xl" aria-hidden>
      <div className="absolute -inset-6 rounded-[10px] bg-[radial-gradient(circle_at_30%_20%,rgba(181,30,53,0.45),transparent_60%),radial-gradient(circle_at_80%_80%,rgba(215,164,90,0.28),transparent_60%)] blur-2xl" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
        className="pixel-frame relative overflow-hidden rounded-[6px] bg-[#23070c]"
      >
        <img
          src={HERO_ART}
          alt="Two pixel characters in a red arcade room"
          width={1600}
          height={900}
          decoding="async"
          className="aspect-[4/3] w-full object-cover sm:aspect-[16/10]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#160609] via-transparent to-transparent" />

        <div className="absolute left-2.5 top-2.5 flex items-center gap-2 rounded-[3px] border border-[#d7a45a]/40 bg-[#160609]/85 px-2.5 py-1.5 font-pixel text-[7px] uppercase leading-none text-[#f6e8d7]">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#7ce7a0] opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#7ce7a0]" />
          </span>
          ROOM LIVE · 2/2
        </div>

        <div className="absolute inset-x-2.5 bottom-2.5 rounded-[4px] border border-[#d7a45a]/30 bg-[#160609]/85 p-2.5 backdrop-blur">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Avatar avatar="fox" color="amber" size="sm" />
              <div>
                <p className="text-xs font-bold leading-tight text-[#f6e8d7]">Luna</p>
                <p className="text-[10px] text-[#9be3b5]">online</p>
              </div>
            </div>
            <span className="flex items-center gap-1 rounded-[3px] bg-[#650d19] px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-[#f6e8d7]/90">
              <Radio className="h-3 w-3 text-[#d7a45a]" /> live
            </span>
            <div className="flex items-center gap-2">
              <div className="text-right">
                <p className="text-xs font-bold leading-tight text-[#f6e8d7]">Milo</p>
                <p className="text-[10px] text-[#9be3b5]">online</p>
              </div>
              <Avatar avatar="panda" color="rose" size="sm" />
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        className="absolute -left-2 top-14 hidden items-center gap-2 rounded-[4px] border border-[#d7a45a]/40 bg-[#1b0509]/95 px-3 py-2 font-pixel text-[7px] uppercase text-[#f6e8d7] shadow-[0_4px_0_rgba(0,0,0,0.5)] sm:flex"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      >
        <Sparkles className="h-3.5 w-3.5 text-[#d7a45a]" /> 6-letter code
      </motion.div>

      <motion.div
        className="absolute -right-2 bottom-20 hidden rounded-[4px] border border-[#d7a45a]/40 bg-[#1b0509]/95 px-3 py-2 shadow-[0_4px_0_rgba(0,0,0,0.5)] sm:block"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
      >
        <p className="font-pixel text-[7px] uppercase text-[#d7a45a]">SCORE</p>
        <p className="font-pixel text-[10px] text-[#f6e8d7]">3 : 2</p>
      </motion.div>
    </div>
  );
}
