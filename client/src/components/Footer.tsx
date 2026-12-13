import { Link } from "react-router-dom";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-[color:var(--border)] bg-[color:var(--bg-0)]/40">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="lg:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            A private digital playground for two. Create a room, share the code and turn any distance into a
            date night.
          </p>
          <p className="mt-4 text-xs text-muted">
            No accounts. No downloads. Rooms are temporary and expire automatically.
          </p>
        </div>
        <div>
          <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-widest text-muted">Play</h3>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-fuchsia-300" to="/games">Games library</Link></li>
            <li><Link className="hover:text-fuchsia-300" to="/how-it-works">How it works</Link></li>
            <li><Link className="hover:text-fuchsia-300" to="/create">Create a room</Link></li>
            <li><Link className="hover:text-fuchsia-300" to="/join">Join a room</Link></li>
            <li><Link className="hover:text-fuchsia-300" to="/custom">Custom questions</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-widest text-muted">Company</h3>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-fuchsia-300" to="/about">About Cuble Game</Link></li>
            <li><Link className="hover:text-fuchsia-300" to="/privacy">Privacy Policy</Link></li>
            <li><Link className="hover:text-fuchsia-300" to="/terms">Terms of Use</Link></li>
            <li>
              <a className="hover:text-fuchsia-300" href="mailto:hello@cublegame.app">Contact</a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-[color:var(--border)] px-4 py-5">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} CUBLE GAME. Two hearts. One room. Endless fun.</p>
          <p>Made for two people who miss each other.</p>
        </div>
      </div>
    </footer>
  );
}
