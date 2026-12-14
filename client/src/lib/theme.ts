const KEY = "twogether:theme";

export type ThemeMode = "dark" | "light";

export function applyTheme(mode: ThemeMode) {
  const root = document.documentElement;
  root.classList.toggle("light", mode === "light");
  root.classList.toggle("dark", mode === "dark");
  localStorage.setItem(KEY, mode);
  window.dispatchEvent(new CustomEvent("twogether:theme", { detail: mode }));
}

export function currentTheme(): ThemeMode {
  return localStorage.getItem(KEY) === "light" ? "light" : "dark";
}

export function initTheme() {
  applyTheme(currentTheme());
}

export function toggleTheme(): ThemeMode {
  const next = currentTheme() === "light" ? "dark" : "light";
  applyTheme(next);
  return next;
}
