import { Section } from "../components/SiteLayout";

const SECTIONS = [
  {
    title: "What we collect",
    body: "Nothing that identifies you outside the room. You choose a nickname, an avatar, a colour and an emoji. These are sent to the server for the session and saved in your browser so you do not have to type them again. We do not ask for an email, phone number, password or social account.",
  },
  {
    title: "What the server keeps",
    body: "Room state lives in server memory: the room code, the two player profiles, the current game state, scores, connection status and chat messages for that session. It is not written to a database and is not used for analytics.",
  },
  {
    title: "Chat and game content",
    body: "Chat messages are visible only to the two people connected to the room. The room holds the most recent messages in memory so a reconnecting player can catch up. Either player can clear the chat. When the room closes or expires, the messages are deleted with the room.",
  },
  {
    title: "18+ content",
    body: "Adult mode is opt-in and requires both players to confirm they are 18 or older. The confirmation is a room-level flag, not identity verification. Answers to adult prompts are not stored in a database and are not shared outside the room.",
  },
  {
    title: "Cookies and local storage",
    body: "We use browser local or session storage for your saved profile, theme choice, mute setting, custom cards and adult-area confirmation. We do not use advertising or cross-site tracking cookies.",
  },
  {
    title: "Room lifetime and deletion",
    body: "Rooms expire automatically after inactivity. Empty rooms are removed after a short grace period. You can delete the room immediately by leaving it; both seats are then released. Refreshing the page attempts to restore your seat only while the room exists.",
  },
  {
    title: "Security",
    body: "Room codes are randomly generated, joins are rate limited, every socket action is checked against the room and player seat, and all game rules run on the server. No system is perfect, so do not share personal secrets in any online chat.",
  },
  {
    title: "Children",
    body: "TWOGETHER is not directed at children. The 18+ section is restricted to adults. If you are under 18, do not enter the adult section or use it with another person.",
  },
  {
    title: "Contact",
    body: "For privacy questions, contact @5urajm on Instagram: https://www.instagram.com/5urajm/. This policy describes the open-source version of the app. If you deploy your own copy, update this page to match your setup.",
  },
];

export default function Privacy() {
  return (
    <div>
      <Section className="max-w-3xl pt-12">
        <p className="eyebrow">Privacy Policy</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold">Your room is private.</h1>
        <p className="mt-3 text-sm text-muted">
          Last updated: {new Date().toLocaleDateString("en-GB", { year: "numeric", month: "long" })}. This page
          explains exactly what the app stores and why.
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
