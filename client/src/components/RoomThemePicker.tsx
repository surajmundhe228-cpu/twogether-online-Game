export const ROOM_THEMES = [
  { id: "midnight", label: "Midnight", preview: "from-violet-600 via-fuchsia-500 to-indigo-700" },
  { id: "rosewood", label: "Rosewood", preview: "from-rose-500 via-pink-400 to-fuchsia-600" },
  { id: "aurora", label: "Aurora", preview: "from-teal-400 via-sky-500 to-violet-600" },
];

export function RoomThemePicker({
  value,
  onChange,
  compact,
}: {
  value: string;
  onChange: (theme: string) => void;
  compact?: boolean;
}) {
  return (
    <div className={`flex ${compact ? "gap-1.5" : "gap-2.5"}`}>
      {ROOM_THEMES.map((theme) => (
        <button
          key={theme.id}
          type="button"
          onClick={() => onChange(theme.id)}
          aria-pressed={value === theme.id}
          className={`flex items-center gap-2 rounded-full border transition ${
            compact ? "h-8 px-2" : "px-3 py-2"
          } ${value === theme.id ? "border-fuchsia-400 bg-fuchsia-500/15" : "border-[color:var(--border)] hover:border-fuchsia-400/50"}`}
          title={theme.label}
        >
          <span className={`h-4 w-4 rounded-full bg-gradient-to-br ${theme.preview}`} />
          {!compact && <span className="text-xs font-semibold">{theme.label}</span>}
        </button>
      ))}
    </div>
  );
}
