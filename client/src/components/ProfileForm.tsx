import { useState } from "react";
import { Dices } from "lucide-react";
import { Avatar, AVATARS, AVATAR_COLORS } from "./Avatar";
import type { Profile } from "../types";
import { getProfile } from "../lib/session";

const EMOJIS = ["💜", "💖", "✨", "🌸", "🎮", "🔥", "🌙", "🍀", "🫶", "🎉"];

interface ProfileFormProps {
  submitLabel: string;
  loading?: boolean;
  onSubmit: (profile: Profile) => void;
  children?: React.ReactNode;
}

export function ProfileForm({ submitLabel, loading, onSubmit, children }: ProfileFormProps) {
  const saved = getProfile();
  const [nickname, setNickname] = useState(saved?.nickname ?? "");
  const [avatar, setAvatar] = useState(saved?.avatar ?? "cat");
  const [color, setColor] = useState(saved?.color ?? "violet");
  const [emoji, setEmoji] = useState(saved?.emoji ?? "💜");
  const [error, setError] = useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const name = nickname.replace(/\s+/g, " ").trim();
    if (name.length < 2) {
      setError("Use at least 2 characters for your nickname.");
      return;
    }
    setError("");
    onSubmit({ nickname: name.slice(0, 18), avatar, color, emoji });
  };

  const randomize = () => {
    setAvatar(AVATARS[Math.floor(Math.random() * AVATARS.length)]);
    setColor(AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]);
    setEmoji(EMOJIS[Math.floor(Math.random() * EMOJIS.length)]);
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label htmlFor="nickname" className="mb-2 block text-sm font-semibold">
          Your nickname
        </label>
        <input
          id="nickname"
          className="field"
          value={nickname}
          maxLength={18}
          autoComplete="nickname"
          placeholder="e.g. Moonlight"
          onChange={(event) => setNickname(event.target.value)}
        />
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-semibold">Choose an avatar</span>
          <button type="button" onClick={randomize} className="btn btn-ghost btn-sm">
            <Dices className="h-3.5 w-3.5" /> Surprise me
          </button>
        </div>
        <div className="grid grid-cols-8 gap-2">
          {AVATARS.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setAvatar(name)}
              aria-label={`Avatar ${name}`}
              aria-pressed={avatar === name}
              className={`grid aspect-square place-items-center rounded-xl border text-xl transition ${
                avatar === name
                  ? "border-fuchsia-400 bg-fuchsia-500/20"
                  : "border-[color:var(--border)] bg-[color:var(--panel-soft)] hover:border-fuchsia-400/50"
              }`}
            >
              <Avatar avatar={name} color={color} size="xs" className="scale-90" />
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <span className="mb-2 block text-sm font-semibold">Avatar colour</span>
          <div className="flex flex-wrap gap-2">
            {AVATAR_COLORS.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setColor(name)}
                aria-label={`Colour ${name}`}
                aria-pressed={color === name}
                className={`h-8 w-8 rounded-full ring-2 transition ${
                  color === name ? "ring-white" : "ring-transparent hover:ring-white/40"
                }`}
              >
                <span
                  className="block h-full w-full rounded-full"
                  style={{
                    background:
                      name === "rose" ? "linear-gradient(135deg,#fb7185,#db2777)"
                      : name === "violet" ? "linear-gradient(135deg,#a78bfa,#7e22ce)"
                      : name === "sky" ? "linear-gradient(135deg,#38bdf8,#4f46e5)"
                      : name === "mint" ? "linear-gradient(135deg,#6ee7b7,#0d9488)"
                      : name === "amber" ? "linear-gradient(135deg,#fcd34d,#f97316)"
                      : "linear-gradient(135deg,#fb923c,#f43f5e)",
                  }}
                />
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="mb-2 block text-sm font-semibold">Profile emoji</span>
          <div className="flex flex-wrap gap-1.5">
            {EMOJIS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setEmoji(value)}
                aria-label={`Emoji ${value}`}
                aria-pressed={emoji === value}
                className={`h-8 w-8 rounded-lg border text-base transition ${
                  emoji === value ? "border-fuchsia-400 bg-fuchsia-500/20" : "border-[color:var(--border)]"
                }`}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-2xl bg-[color:var(--panel-soft)] p-3">
        <Avatar avatar={avatar} color={color} emoji={emoji} size="md" />
        <div className="min-w-0">
          <p className="truncate font-semibold">{nickname.trim() || "Your name"}</p>
          <p className="text-xs text-muted">This is how your partner will see you.</p>
        </div>
      </div>

      {children}
      {error && <p className="text-sm text-rose-400">{error}</p>}

      <button type="submit" className="btn btn-primary w-full" disabled={loading}>
        {loading ? "Please wait…" : submitLabel}
      </button>
      <p className="text-center text-[11px] leading-relaxed text-muted">
        No account, email or password. Only your nickname and avatar are kept, in this browser.
      </p>
    </form>
  );
}
