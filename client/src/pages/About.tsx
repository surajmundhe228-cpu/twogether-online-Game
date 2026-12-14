import { Link } from "react-router-dom";
import { Heart, Instagram, Lock, Sparkles, Users } from "lucide-react";
import { Section } from "../components/SiteLayout";

export default function About() {
  return (
    <div>
      <Section className="pt-12">
        <p className="eyebrow">About</p>
        <h1 className="mt-2 max-w-3xl font-display text-4xl font-extrabold uppercase sm:text-5xl">
          A small private world, built for two.
        </h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted">
          TWOGETHER exists because long-distance relationships should not be limited to another video call. We wanted
          a place where two people can enter a room, pick a game and forget the kilometres for a while. No accounts,
          no public profiles and no noise. Just a code, a partner and something to do together.
        </p>
      </Section>

      <Section className="py-10">
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            {
              icon: Users,
              title: "Made for exactly two",
              text: "Every feature assumes a pair: one host, one guest, two seats, shared state. Rooms are private and full at two players.",
            },
            {
              icon: Heart,
              title: "Playful, not performative",
              text: "The design leans romantic and cosy rather than competitive. There are scoreboards, but the point is the time you spend together.",
            },
            {
              icon: Lock,
              title: "Privacy by default",
              text: "No login, no tracking profile, no stored conversations. Temporary session data is kept only to restore your seat after a refresh.",
            },
            {
              icon: Sparkles,
              title: "A real multiplayer app",
              text: "Moves, answers, turns and scores are validated on the server and pushed to both players in real time. Nothing is faked.",
            },
          ].map((item) => (
            <div key={item.title} className="card p-6">
              <item.icon className="h-6 w-6 text-fuchsia-300" />
              <h2 className="mt-3 font-display text-lg font-bold">{item.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">{item.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section className="py-10">
        <div className="card bg-gradient-to-br from-violet-600/30 to-fuchsia-500/20 p-8 text-center">
          <h2 className="font-display text-2xl font-extrabold">Two hearts. One room. Endless fun.</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted">That is the whole idea. Start a room tonight.</p>
          <Link to="/create" className="btn btn-primary mt-5">Create a Room</Link>
        </div>
      </Section>

      <Section className="pb-12">
        <h2 className="font-display text-xl font-bold">Contact</h2>
        <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
          Questions, bugs or ideas:
          <a
            className="inline-flex items-center gap-1.5 font-semibold text-fuchsia-300 hover:underline"
            href="https://www.instagram.com/5urajm/"
            target="_blank"
            rel="noreferrer noopener"
          >
            <Instagram className="h-4 w-4" /> @5urajm on Instagram
          </a>
        </p>
      </Section>
    </div>
  );
}
