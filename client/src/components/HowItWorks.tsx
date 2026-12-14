import { DoorOpen, Rocket, Share2 } from "lucide-react";

const STEPS = [
  {
    icon: DoorOpen,
    title: "Create a private room",
    text: "Pick a nickname and an avatar. You get a private six-character room code in a second.",
  },
  {
    icon: Share2,
    title: "Share your unique code",
    text: "Copy the code or send the invite link through any chat app. Only people with the code can enter.",
  },
  {
    icon: Rocket,
    title: "Play together from anywhere",
    text: "When your partner joins, pick a game and every move syncs in real time.",
  },
];

function StepArt({ index }: { index: number }) {
  if (index === 0) {
    return (
      <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden>
        <defs>
          <linearGradient id="s1a" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7c4dff" />
            <stop offset="1" stopColor="#ff6fb6" />
          </linearGradient>
        </defs>
        <rect x="34" y="20" width="132" height="80" rx="14" fill="#121730" stroke="rgba(255,255,255,0.14)" />
        <rect x="34" y="20" width="132" height="20" rx="14" fill="url(#s1a)" opacity="0.35" />
        <circle cx="48" cy="30" r="3" fill="#ff9ed2" />
        <circle cx="58" cy="30" r="3" fill="rgba(255,255,255,0.35)" />
        <rect x="50" y="52" width="100" height="16" rx="8" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.14)" strokeDasharray="3 4" />
        <text x="100" y="64" textAnchor="middle" fill="#e6dcff" fontSize="10" fontFamily="monospace" letterSpacing="4">C8K29P</text>
        <rect x="66" y="78" width="68" height="12" rx="6" fill="url(#s1a)" />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden>
        <defs>
          <linearGradient id="s2a" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#b49cff" />
            <stop offset="1" stopColor="#ff8fcd" />
          </linearGradient>
        </defs>
        <rect x="22" y="30" width="92" height="34" rx="16" fill="#121730" stroke="rgba(255,255,255,0.14)" />
        <circle cx="128" cy="24" r="16" fill="url(#s2a)" opacity="0.85" />
        <path d="M124 19l7 5-7 5z" fill="#0b0e1d" />
        <rect x="86" y="62" width="92" height="34" rx="16" fill="url(#s2a)" opacity="0.22" stroke="rgba(255,255,255,0.16)" />
        <rect x="98" y="74" width="52" height="4" rx="2" fill="rgba(255,255,255,0.5)" />
        <rect x="98" y="82" width="68" height="4" rx="2" fill="rgba(255,255,255,0.3)" />
        <circle cx="38" cy="47" r="4" fill="#b49cff" />
        <circle cx="50" cy="47" r="4" fill="rgba(255,255,255,0.4)" />
        <path d="M66 47c6-6 14-6 20 0" stroke="rgba(255,255,255,0.35)" strokeWidth="2" fill="none" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="s3a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7c4dff" />
          <stop offset="1" stopColor="#7ce7d3" />
        </linearGradient>
        <linearGradient id="s3b" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff6fb6" />
          <stop offset="1" stopColor="#ffb38a" />
        </linearGradient>
      </defs>
      <rect x="52" y="16" width="96" height="88" rx="14" fill="#121730" stroke="rgba(255,255,255,0.12)" />
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => (
          <rect
            key={`${r}-${c}`}
            x={64 + c * 24}
            y={28 + r * 24}
            width="18"
            height="18"
            rx="5"
            fill={(r + c) % 2 === 0 ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.02)"}
          />
        )),
      )}
      <rect x="64" y="28" width="18" height="18" rx="5" fill="url(#s3a)" />
      <rect x="112" y="76" width="18" height="18" rx="5" fill="url(#s3b)" />
      <circle cx="42" cy="34" r="14" fill="url(#s3a)" opacity="0.9" />
      <circle cx="158" cy="86" r="14" fill="url(#s3b)" opacity="0.9" />
      <path d="M42 34 C 20 70, 180 40, 158 86" stroke="rgba(180,156,255,0.45)" strokeWidth="1.6" strokeDasharray="4 5" fill="none" />
    </svg>
  );
}

export function HowItWorks({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`grid gap-4 ${compact ? "sm:grid-cols-3" : "md:grid-cols-3"}`}>
      {STEPS.map((step, index) => (
        <div key={step.title} className="card group relative overflow-hidden p-5">
          <div className="relative mb-4 h-28 overflow-hidden rounded-2xl border border-[color:var(--border)] bg-[color:var(--panel-soft)]">
            <StepArt index={index} />
            <span className="absolute right-3 top-2 font-display text-3xl font-bold text-white/10">
              0{index + 1}
            </span>
          </div>
          <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[color:var(--pink)]">
            <step.icon className="h-3.5 w-3.5" /> Step {index + 1}
          </span>
          <h3 className="mt-1.5 font-display text-base font-bold">{step.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted">{step.text}</p>
        </div>
      ))}
    </div>
  );
}
