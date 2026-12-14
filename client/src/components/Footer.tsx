import { Link } from "react-router-dom";
import { ArrowUpRight, Heart, Instagram, Sparkles } from "lucide-react";
import { Logo } from "./Logo";
import { REPLAY_EVENT } from "./Curtain";

const INSTAGRAM = "https://www.instagram.com/5urajm/";

const QUICK = [
  { to: "/", label: "Home" },
  { to: "/games", label: "Games" },
  { to: "/how-it-works", label: "How It Works" },
  { to: "/about", label: "About" },
];

const EXPLORE = [
  { to: "/games?cat=classic", label: "Classic Arcade" },
  { to: "/games?cat=couple", label: "Couple Games" },
  { to: "/games?cat=romantic", label: "Romantic Games" },
  { to: "/games?cat=spicy", label: "18+ Spicy Room" },
];

export function Footer() {
  const replay = () => window.dispatchEvent(new Event(REPLAY_EVENT));

  return (
    <footer className="mt-24 px-3 pb-6 sm:px-5">
      <div className="mx-auto w-full max-w-6xl overflow-hidden rounded-[8px] border border-[#d7a45a]/30 bg-[#1b0509]/80 backdrop-blur-xl">
        <div className="relative overflow-hidden border-b border-[#d7a45a]/25 px-6 py-10 sm:px-10">
          <div className="pointer-events-none absolute inset-0 opacity-40 [background-image:repeating-linear-gradient(90deg,rgba(0,0,0,0.4)_0_18px,rgba(181,30,53,0.18)_18px_36px)]" />
          <div className="relative grid gap-8 md:grid-cols-[1.15fr_0.85fr] md:items-center">
            <div>
              <p className="eyebrow">MADE WITH PIXELS &amp; PASSION</p>
              <h2 className="mt-3 max-w-xl font-display text-2xl font-bold leading-snug sm:text-3xl">
                Enjoying Twogether? Have an idea, found a bug, or want to suggest a new game? Let&apos;s connect!
              </h2>
              <p className="mt-3 flex items-center gap-2 text-sm text-muted">
                <Heart className="h-4 w-4 text-[#d7a45a]" /> Every pixel of support means a lot.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a className="btn btn-primary" href={INSTAGRAM} target="_blank" rel="noreferrer noopener">
                  <Instagram className="h-4 w-4" /> Contact Developer
                </a>
                <a className="btn btn-secondary" href={INSTAGRAM} target="_blank" rel="noreferrer noopener">
                  <Sparkles className="h-4 w-4 text-[#d7a45a]" /> Support the Developer
                </a>
                <a
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#e8bf83] hover:underline"
                  href={INSTAGRAM}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  @5urajm <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[280px]">
              <div className="pixel-frame overflow-hidden rounded-[4px]">
                <img
                  src="/developer.webp"
                  alt="Pixel-art developer at a retro computer"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="absolute -right-3 -top-3 inline-flex items-center gap-1 rounded-[3px] border border-[#d7a45a]/60 bg-[#350711] px-2 py-1 font-pixel text-[8px] uppercase text-[#e8bf83]">
                dev · @5urajm
              </span>
            </div>
          </div>
        </div>

        <div className="grid gap-10 px-6 py-10 sm:px-10 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs font-display text-base text-[color:var(--text)]">
              Different places. One playground.
            </p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
              A private retro arcade for two. Create a room, share the code and turn any distance into a
              date night.
            </p>
          </div>

          <div>
            <h3 className="mb-3 font-pixel text-[9px] uppercase text-[#d7a45a]">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              {QUICK.map((link) => (
                <li key={link.to}>
                  <Link className="transition hover:text-[#e8bf83]" to={link.to}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 font-pixel text-[9px] uppercase text-[#d7a45a]">Explore</h3>
            <ul className="space-y-2 text-sm">
              {EXPLORE.map((link) => (
                <li key={link.to}>
                  <Link className="transition hover:text-[#e8bf83]" to={link.to}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 font-pixel text-[9px] uppercase text-[#d7a45a]">Developer</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a className="transition hover:text-[#e8bf83]" href={INSTAGRAM} target="_blank" rel="noreferrer noopener">
                  Contact Developer
                </a>
              </li>
              <li>
                <a
                  className="inline-flex items-center gap-1.5 transition hover:text-[#e8bf83]"
                  href={INSTAGRAM}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <Instagram className="h-3.5 w-3.5" /> Instagram: @5urajm
                </a>
              </li>
              <li>
                <a className="transition hover:text-[#e8bf83]" href={INSTAGRAM} target="_blank" rel="noreferrer noopener">
                  Support the Developer
                </a>
              </li>
              <li>
                <button type="button" className="transition hover:text-[#e8bf83]" onClick={replay}>
                  Replay Intro
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#d7a45a]/20 px-6 py-5 sm:px-10">
          <div className="flex flex-col gap-2 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Twogether. Built with pixels and love.</p>
            <p className="flex items-center gap-2">
              <span className="inline-flex gap-1 mr-1" aria-hidden>
                <span className="h-1 w-1 animate-pulse bg-[#d7a45a]" />
                <span className="h-1 w-1 animate-pulse bg-[#b51e35] [animation-delay:400ms]" />
                <span className="h-1 w-1 animate-pulse bg-[#f6e8d7] [animation-delay:800ms]" />
              </span>
              No login. No downloads. Just two people having fun.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
