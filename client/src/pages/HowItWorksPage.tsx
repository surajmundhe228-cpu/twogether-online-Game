import { Link } from "react-router-dom";
import { ShieldCheck, Sparkles } from "lucide-react";
import { Section } from "../components/SiteLayout";
import { HowItWorks } from "../components/HowItWorks";

const FAQ = [
  {
    q: "Do we need an account?",
    a: "No. There is no sign-up, email or password. You pick a nickname and avatar, and the browser remembers them for your next visit.",
  },
  {
    q: "How long does a room live?",
    a: "A room expires automatically when it has been idle, and empty rooms are removed after a short grace period. Refresh the page and you return to the same seat if the room is still alive.",
  },
  {
    q: "Can someone else guess our code?",
    a: "Codes use six characters from a large alphabet and join attempts are rate limited. Still, only share your code with the person you want in the room. The room holds exactly two players.",
  },
  {
    q: "What happens if our connection drops?",
    a: "Your seat is saved for a few minutes. When you come back, the room state, chat and current game are restored from the server.",
  },
  {
    q: "Is the 18+ area checked?",
    a: "It is an opt-in honesty gate, not identity verification. Both players must confirm they are adults. Every card can be skipped and you can leave at any time.",
  },
  {
    q: "Can we play the same game again?",
    a: "Yes. Every finished game offers Play Again, Choose Another Game and Back to Room. Scores are kept for the current room.",
  },
];

export default function HowItWorksPage() {
  return (
    <div>
      <Section className="pt-12">
        <p className="eyebrow">How it works</p>
        <h1 className="mt-2 max-w-2xl font-display text-4xl font-extrabold uppercase sm:text-5xl">
          One code, two people, a whole night together.
        </h1>
        <p className="mt-3 max-w-2xl text-muted">
          Twogether is built for long-distance couples who want to do something together, not just chat about their
          day. No app store, no sign-up, no waiting for downloads.
        </p>
      </Section>

      <Section className="py-10">
        <HowItWorks />
      </Section>

      <Section className="py-10">
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="card p-6 lg:col-span-2">
            <h2 className="font-display text-xl font-bold">What the room keeps</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              A room holds your nicknames, avatars, the current game, the score, and the chat for that session. The
              server keeps this in memory only. There is no database of conversations and no analytics profile. When
              the room expires, it is gone.
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              <li className="flex gap-2"><Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-fuchsia-300" /> Six-character code, two seats maximum.</li>
              <li className="flex gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" /> Every move is validated on the server, not in the browser.</li>
              <li className="flex gap-2"><Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-fuchsia-300" /> Chat is visible only to the two people in the room.</li>
              <li className="flex gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" /> Adult prompts are opt-in and never written to a database.</li>
            </ul>
          </div>
          <div className="card flex flex-col justify-between p-6">
            <div>
              <p className="eyebrow">Ready?</p>
              <p className="mt-2 font-display text-xl font-bold">Make the room. Send the code.</p>
              <p className="mt-2 text-sm text-muted">It takes about thirty seconds.</p>
            </div>
            <Link to="/create" className="btn btn-primary mt-5 w-full">Create a Room</Link>
          </div>
        </div>
      </Section>

      <Section className="py-10">
        <h2 className="font-display text-2xl font-extrabold">Questions people ask</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {FAQ.map((item) => (
            <details key={item.q} className="card p-4 group">
              <summary className="cursor-pointer list-none font-semibold marker:hidden">
                {item.q}
                <span className="float-right text-muted transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </Section>
    </div>
  );
}
