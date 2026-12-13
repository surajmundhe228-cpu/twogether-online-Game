import { DoorOpen, Rocket, Share2 } from "lucide-react";

const STEPS = [
  {
    icon: DoorOpen,
    title: "Create a room",
    text: "Pick a nickname and an avatar. You get a private six-character room code in a second.",
  },
  {
    icon: Share2,
    title: "Share your code",
    text: "Copy the code or send the invite link through any chat app. Only people with the code can enter.",
  },
  {
    icon: Rocket,
    title: "Play together",
    text: "When your partner joins, pick a game and the room syncs every move in real time.",
  },
];

export function HowItWorks({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`grid gap-4 ${compact ? "sm:grid-cols-3" : "md:grid-cols-3"}`}>
      {STEPS.map((step, index) => (
        <div key={step.title} className="card relative p-5">
          <span className="absolute right-4 top-3 font-display text-3xl font-extrabold text-white/10">
            0{index + 1}
          </span>
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-violet-500/30 to-fuchsia-500/30 text-fuchsia-200 ring-1 ring-white/10">
            <step.icon className="h-5 w-5" />
          </span>
          <h3 className="mt-3 font-display text-base font-bold">{step.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted">{step.text}</p>
        </div>
      ))}
    </div>
  );
}
