const AVATAR_EMOJI: Record<string, string> = {
  cat: "🐱", fox: "🦊", panda: "🐼", bunny: "🐰", bear: "🐻", penguin: "🐧",
  koala: "🐨", tiger: "🐯", lion: "🦁", frog: "🐸", unicorn: "🦄", robot: "🤖",
  alien: "👽", ghost: "👻", pumpkin: "🎃", crown: "👑",
};

export const AVATARS = Object.keys(AVATAR_EMOJI);

const COLORS: Record<string, string> = {
  rose: "from-rose-400 to-pink-600",
  violet: "from-violet-400 to-purple-700",
  sky: "from-sky-400 to-indigo-600",
  mint: "from-emerald-300 to-teal-600",
  amber: "from-amber-300 to-orange-500",
  coral: "from-orange-400 to-rose-500",
};

export const AVATAR_COLORS = Object.keys(COLORS);

const SIZES: Record<string, { box: string; text: string; badge: string }> = {
  xs: { box: "h-8 w-8", text: "text-base", badge: "h-4 w-4 text-[9px]" },
  sm: { box: "h-10 w-10", text: "text-lg", badge: "h-5 w-5 text-[10px]" },
  md: { box: "h-14 w-14", text: "text-2xl", badge: "h-6 w-6 text-xs" },
  lg: { box: "h-20 w-20", text: "text-4xl", badge: "h-7 w-7 text-sm" },
  xl: { box: "h-28 w-28", text: "text-5xl", badge: "h-8 w-8 text-base" },
};

interface AvatarProps {
  avatar: string;
  color?: string;
  emoji?: string;
  size?: keyof typeof SIZES;
  online?: boolean;
  className?: string;
  pulse?: boolean;
}

export function Avatar({ avatar, color = "violet", emoji, size = "md", online, className = "", pulse }: AvatarProps) {
  const s = SIZES[size] ?? SIZES.md;
  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      {pulse && (
        <span className="absolute inset-0 animate-pulseRing rounded-full bg-fuchsia-400/40" aria-hidden />
      )}
      <div
        className={`relative grid ${s.box} place-items-center rounded-full bg-gradient-to-br ${
          COLORS[color] ?? COLORS.violet
        } shadow-glow ring-2 ring-white/20`}
      >
        <span className={s.text} role="img" aria-label={`${avatar} avatar`}>
          {AVATAR_EMOJI[avatar] ?? "🐱"}
        </span>
        {emoji && (
          <span
            className={`absolute -bottom-1 -right-1 grid ${s.badge} place-items-center rounded-full bg-white/95 shadow`}
          >
            {emoji}
          </span>
        )}
        {typeof online === "boolean" && (
          <span
            className={`absolute -top-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-[color:var(--bg-0)] ${
              online ? "bg-emerald-400" : "bg-slate-500"
            }`}
            title={online ? "Online" : "Offline"}
          />
        )}
      </div>
    </div>
  );
}

export function avatarEmoji(name: string) {
  return AVATAR_EMOJI[name] ?? "🐱";
}
