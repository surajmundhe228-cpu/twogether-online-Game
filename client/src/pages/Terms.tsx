import { Section } from "../components/SiteLayout";

const SECTIONS = [
  {
    title: "Using TWOGETHER",
    body: "TWOGETHER is a two-player game room service. You need a nickname, an avatar and a room code. You are responsible for the content you send and for the person you invite. Rooms are private and hold two active players.",
  },
  {
    title: "No accounts and no guarantees of recovery",
    body: "There are no accounts. Seats are tied to a temporary session in your browser. Clearing browser data or losing the room code can end your access to a room. Rooms expire automatically and may be removed without notice.",
  },
  {
    title: "Respect and consent",
    body: "You must treat the other player with respect. Harassment, threats, coercion, hate speech and sharing another person's private information are not allowed. Every activity in the app can be skipped, stopped or left. In adult mode, both players must be 18 or older and both must consent before the game starts. Consent can be withdrawn at any time.",
  },
  {
    title: "Adult content",
    body: "The 18+ section contains flirty and adult-oriented prompts, not explicit sexual content. Age confirmation is an honesty check, not identity verification. Do not use the adult section if you are under 18, and do not pressure another person to use it.",
  },
  {
    title: "Your content",
    body: "You keep ownership of what you write or draw. You give the service only the technical permission needed to display it to the other player in your room for the duration of the session. Do not upload content you do not have the right to share.",
  },
  {
    title: "Availability",
    body: "The service is provided as is, without warranties. Rooms are held in memory, so a server restart or an outage can end a room. We are not liable for lost game state, lost chat or missed date nights.",
  },
  {
    title: "Ending use",
    body: "You may leave and delete a room at any time. We may limit or block access for abuse, attempts to break rate limits, room-code guessing, or behaviour that harms other players.",
  },
  {
    title: "Contact",
    body: "Questions about these terms: @5urajm on Instagram, https://www.instagram.com/5urajm/.",
  },
];

export default function Terms() {
  return (
    <div>
      <Section className="max-w-3xl pt-12">
        <p className="eyebrow">Terms of Use</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold">Simple rules for a good room.</h1>
        <p className="mt-3 text-sm text-muted">
          Last updated: {new Date().toLocaleDateString("en-GB", { year: "numeric", month: "long" })}. By using the app
          you agree to these terms.
        </p>
        <div className="mt-8 space-y-6">
          {SECTIONS.map((section) => (
            <section key={section.title}>
              <h2 className="font-display text-lg font-bold">{section.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{section.body}</p>
            </section>
          ))}
        </div>
      </Section>
    </div>
  );
}
