import {
  Bird,
  Bot,
  Cat,
  Crown,
  Dog,
  Fish,
  Flame,
  Ghost,
  Leaf,
  Moon,
  PawPrint,
  Rabbit,
  Rocket,
  Sparkles,
  Squirrel,
  Turtle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const AVATAR_ICON: Record<string, LucideIcon> = {
  cat: Cat,
  fox: Flame,
  panda: Leaf,
  bunny: Rabbit,
  bear: Squirrel,
  penguin: Bird,
  koala: PawPrint,
  tiger: Flame,
  lion: Crown,
  frog: Turtle,
  unicorn: Sparkles,
  robot: Bot,
  alien: Rocket,
  ghost: Ghost,
  pumpkin: Moon,
  crown: Crown,
  fish: Fish,
  dog: Dog,
};

export const AVATARS = Object.keys(AVATAR_ICON);

const COLORS: Record<string, string> = {
  rose: "from-rose-400 to-pink-600",
  violet: "from-violet-400 to-purple-700",
  sky: "from-sky-400 to-indigo-600",
  mint: "from-emerald-300 to-teal-600",
  amber: "from-amber-300 to-orange-500",
  coral: "from-orange-400 to-rose-500",
};

export const AVATAR_COLORS = Object.keys(COLORS);

const SIZES: Record<string, { box: string; icon: string; badge: string }> = {
  xs: { box: "h-8 w-8", icon: "h-4 w-4", badge: "h-4 w-4 text-[9px]" },
  sm: { box: "h-10 w-10", icon: "h-5 w-5", badge: "h-5 w-5 text-[10px]" },
  md: { box: "h-14 w-14", icon: "h-7 w-7", badge: "h-6 w-6 text-xs" },
  lg: { box: "h-20 w-20", icon: "h-9 w-9", badge: "h-7 w-7 text-sm" },
  xl: { box: "h-28 w-28", icon: "h-12 w-12", badge: "h-8 w-8 text-base" },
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

export function Avatar({ avatar, color = "violet", size = "md", online, className = "", pulse }: AvatarProps) {
  const s = SIZES[size] ?? SIZES.md;
  const Icon = AVATAR_ICON[avatar] ?? Cat;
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
        <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.45),transparent_60%)]" />
        <Icon className={`relative ${s.icon} text-white`} strokeWidth={2} aria-hidden />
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

export function AvatarIcon({ name, className }: { name: string; className?: string }) {
  const Icon = AVATAR_ICON[name] ?? Cat;
  return <Icon className={className} strokeWidth={2} aria-hidden />;
}

export function avatarEmoji(name: string) {
  return name;
}
