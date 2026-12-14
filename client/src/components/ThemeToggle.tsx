import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { currentTheme, toggleTheme, type ThemeMode } from "../lib/theme";

export function ThemeToggle() {
  const [mode, setMode] = useState<ThemeMode>(currentTheme());

  useEffect(() => {
    const onChange = (event: Event) => {
      const detail = (event as CustomEvent<ThemeMode>).detail;
      setMode(detail);
    };
    window.addEventListener("twogether:theme", onChange);
    return () => window.removeEventListener("twogether:theme", onChange);
  }, []);

  return (
    <button
      type="button"
      onClick={() => setMode(toggleTheme())}
      className="grid h-10 w-10 place-items-center rounded-full border border-[color:var(--border)] bg-[color:var(--panel-soft)] transition hover:border-fuchsia-400/60 hover:text-fuchsia-300"
      aria-label={mode === "light" ? "Switch to dark theme" : "Switch to light theme"}
      title={mode === "light" ? "Switch to dark theme" : "Switch to light theme"}
    >
      {mode === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
    </button>
  );
}
