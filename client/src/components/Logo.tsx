import { Link } from "react-router-dom";
import { Heart, Gamepad2 } from "lucide-react";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="group inline-flex items-center gap-2.5" aria-label="CUBLE GAME home">
      <span className="relative grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-pink-500 shadow-glow">
        <Gamepad2 className="h-5 w-5 text-white" strokeWidth={2.4} />
        <Heart className="absolute -right-1 -top-1 h-4 w-4 fill-white text-pink-500 drop-shadow" />
      </span>
      {!compact && (
        <span className="font-display text-lg font-extrabold tracking-tight">
          CUBLE
          <span className="ml-1 bg-gradient-to-r from-fuchsia-400 to-pink-300 bg-clip-text text-transparent">GAME</span>
        </span>
      )}
    </Link>
  );
}
