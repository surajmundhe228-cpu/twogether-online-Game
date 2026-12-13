import { useEffect, useRef, useState } from "react";
import { Eraser, Send, Smile } from "lucide-react";
import { useRoom } from "../context/RoomContext";
import { Avatar } from "./Avatar";
import { playSound } from "../lib/sound";

const REACTIONS = ["💜", "😘", "😂", "🔥", "👏", "😮"];

const formatTime = (value: number) =>
  new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export function ChatPanel({ compact = false }: { compact?: boolean }) {
  const { room, sendChat, sendReaction, setTyping, partnerTyping, clearChat } = useRoom();
  const [text, setText] = useState("");
  const [showReactions, setShowReactions] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);
  const typingTimeout = useRef<number | null>(null);
  const lastCount = useRef(0);

  useEffect(() => {
    if (!room) return;
    if (room.chat.length !== lastCount.current) {
      lastCount.current = room.chat.length;
      const node = listRef.current;
      if (node) node.scrollTop = node.scrollHeight;
      const last = room.chat[room.chat.length - 1];
      if (last?.kind === "text" && last.slot !== room.you) playSound("message");
    }
  }, [room]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;
    setText("");
    setTyping(false);
    await sendChat(value);
    playSound("pop");
  };

  const onChange = (value: string) => {
    setText(value);
    setTyping(true);
    if (typingTimeout.current) window.clearTimeout(typingTimeout.current);
    typingTimeout.current = window.setTimeout(() => setTyping(false), 1500);
  };

  return (
    <div className={`card flex min-h-0 flex-col overflow-hidden ${compact ? "" : "h-full"}`}>
      <div className="flex items-center justify-between border-b border-[color:var(--border)] px-4 py-3">
        <div>
          <h2 className="font-display text-sm font-bold">Room chat</h2>
          <p className="text-[11px] text-muted">Private to this room · cleared when you leave</p>
        </div>
        <button
          onClick={() => {
            if (window.confirm("Clear the chat for both players?")) void clearChat();
          }}
          className="btn btn-ghost btn-sm"
          aria-label="Clear chat"
          title="Clear chat"
        >
          <Eraser className="h-4 w-4" />
        </button>
      </div>

      <div
        ref={listRef}
        className={`min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3 ${compact ? "max-h-64" : ""}`}
        aria-live="polite"
      >
        {room?.chat.length === 0 && (
          <p className="py-8 text-center text-xs leading-relaxed text-muted">
            Say hello. Chat stays inside this room and is not stored after the room closes.
          </p>
        )}
        {room?.chat.map((message) =>
          message.kind === "system" ? (
            <p key={message.id} className="text-center text-[11px] italic text-muted">
              {message.text}
            </p>
          ) : (
            <div
              key={message.id}
              className={`flex items-end gap-2 ${message.slot === room.you ? "flex-row-reverse" : ""}`}
            >
              <Avatar avatar={message.avatar} size="xs" />
              <div className={`max-w-[78%] ${message.slot === room.you ? "text-right" : ""}`}>
                <p className="mb-0.5 text-[10px] text-muted">
                  {message.slot === room.you ? "You" : message.nickname} · {formatTime(message.at)}
                </p>
                <p
                  className={`inline-block rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                    message.slot === room.you
                      ? "bg-gradient-to-br from-violet-500/90 to-fuchsia-500/90 text-white"
                      : "bg-[color:var(--panel-soft)] text-[color:var(--text)]"
                  }`}
                >
                  {message.text}
                </p>
              </div>
            </div>
          ),
        )}
        {partnerTyping && <p className="text-[11px] italic text-muted">Your partner is typing…</p>}
      </div>

      {showReactions && (
        <div className="flex flex-wrap gap-1 border-t border-[color:var(--border)] px-3 py-2">
          {REACTIONS.map((emoji) => (
            <button
              key={emoji}
              onClick={() => {
                sendReaction(emoji);
                setShowReactions(false);
              }}
              className="rounded-lg px-2 py-1 text-lg transition hover:bg-white/10"
              aria-label={`Send reaction ${emoji}`}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={submit} className="flex items-center gap-2 border-t border-[color:var(--border)] p-3">
        <button
          type="button"
          onClick={() => setShowReactions((value) => !value)}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted transition hover:bg-white/5 hover:text-[color:var(--text)]"
          aria-label="Send a reaction"
          aria-expanded={showReactions}
        >
          <Smile className="h-5 w-5" />
        </button>
        <input
          className="field py-2.5"
          placeholder="Write a message…"
          value={text}
          maxLength={280}
          onChange={(event) => onChange(event.target.value)}
          aria-label="Chat message"
        />
        <button type="submit" className="btn btn-primary btn-sm h-10 w-10 shrink-0 !px-0" aria-label="Send message">
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
