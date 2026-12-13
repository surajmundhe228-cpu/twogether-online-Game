import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Trash2, Wand2 } from "lucide-react";
import { Section } from "../components/SiteLayout";
import { getCustomCards, saveCustomCards, type CustomCard } from "../lib/session";
import { toast } from "../components/Toaster";

const EXAMPLES = [
  "What is one place you want us to wake up together?",
  "Dare — Describe our first meeting as a movie trailer.",
  "What is a tiny habit of mine that you would miss?",
];

export default function CustomQuestions() {
  const [cards, setCards] = useState<CustomCard[]>(getCustomCards());
  const [text, setText] = useState("");

  const save = (next: CustomCard[]) => {
    setCards(next);
    saveCustomCards(next);
  };

  const add = () => {
    const value = text.replace(/\s+/g, " ").trim();
    if (value.length < 4) {
      toast("Write a longer question or dare.", "error");
      return;
    }
    save([...cards, { id: crypto.randomUUID(), text: value.slice(0, 160) }]);
    setText("");
    toast("Card saved. It will be added to your next card game.", "success");
  };

  return (
    <Section className="max-w-2xl pt-12">
      <p className="eyebrow">Custom questions</p>
      <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">Make the game yours</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Write your own questions or dares. They are saved in this browser only and are added to your next card-based
        game (Truth or Dare, Would You Rather, Intimacy and others) when you start it from the room. Both players see
        them once the game begins.
      </p>

      <div className="card mt-6 p-5">
        <label htmlFor="custom" className="mb-2 block text-sm font-semibold">New question or dare</label>
        <textarea
          id="custom"
          className="field min-h-24 resize-none"
          placeholder="e.g. What is a memory of us that always makes you smile?"
          value={text}
          maxLength={160}
          onChange={(event) => setText(event.target.value)}
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] text-muted">{text.length}/160 · optional: start with “Dare —” to mark a dare.</p>
          <button className="btn btn-primary btn-sm" onClick={add}>
            <Plus className="h-4 w-4" /> Save card
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {EXAMPLES.map((example) => (
          <button key={example} className="chip max-w-full" onClick={() => setText(example)}>
            <Wand2 className="h-3 w-3 shrink-0" /> <span className="truncate">{example}</span>
          </button>
        ))}
      </div>

      <div className="mt-8">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Saved cards ({cards.length})</h2>
          {cards.length > 0 && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => {
                if (window.confirm("Delete all custom cards from this browser?")) save([]);
              }}
            >
              Clear all
            </button>
          )}
        </div>
        {cards.length === 0 ? (
          <div className="card p-6 text-center text-sm text-muted">No custom cards yet.</div>
        ) : (
          <ul className="space-y-2">
            {cards.map((card) => (
              <li key={card.id} className="card flex items-center justify-between gap-3 p-3 text-sm">
                <span>{card.text}</span>
                <button
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted hover:bg-rose-500/10 hover:text-rose-300"
                  onClick={() => save(cards.filter((c) => c.id !== card.id))}
                  aria-label="Delete card"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="mt-6 text-center text-xs text-muted">
        <Link className="text-fuchsia-300 hover:underline" to="/games">Browse the games library</Link> to start a card
        game in your room.
      </p>
    </Section>
  );
}
