import { useState } from "react";
import { motion } from "framer-motion";
import { Crown, RotateCcw } from "lucide-react";
import { useRoom } from "../context/RoomContext";
import { GameResult } from "./GameResult";

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];
const squareName = (index: number) => `${FILES[index % 8]}${8 - Math.floor(index / 8)}`;

export function Checkers({ state }: { state: any }) {
  const { room, sendAction, restartGame } = useRoom();
  const [selected, setSelected] = useState<number | null>(null);
  if (!room) return null;

  const board: (string | null)[] = state.board;
  const myTurn = state.turn === room.you && !state.finished;
  const partner = room.players[room.you === "A" ? "B" : "A"];
  const partnerName = partner?.nickname ?? "Partner";
  const legal: { from: number; to: number; capture: number | null }[] = state.legalMoves ?? [];
  const targets = selected === null ? [] : legal.filter((m) => m.from === selected);

  const clickSquare = (index: number) => {
    if (!myTurn) return;
    if (selected !== null) {
      const move = legal.find((m) => m.from === selected && m.to === index);
      if (move) {
        sendAction({ type: "move", payload: { from: selected, to: index } });
        setSelected(null);
        return;
      }
    }
    const piece = board[index];
    if (piece && piece[0] === room.you) setSelected(index);
    else setSelected(null);
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-display text-lg font-bold">
            {state.finished
              ? state.winner === "draw"
                ? "Game drawn"
                : state.winner === room.you
                  ? "You won the game"
                  : `${partnerName} won the game`
              : myTurn
                ? state.mustCapture
                  ? "Your turn — a capture is required"
                  : "Your turn"
                : `${partnerName} is thinking…`}
          </p>
          <p className="text-xs text-muted">
            You are {room.you === "A" ? "cream" : "crimson"} · {state.pieces?.[room.you] ?? 0} pieces left
          </p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => void restartGame()} aria-label="Restart game">
          <RotateCcw className="h-4 w-4" /> Restart
        </button>
      </div>

      <div className="mx-auto grid max-w-md grid-cols-8 overflow-hidden rounded-xl border-2 border-[#d7a45a]/40 shadow-[0_0_40px_-12px_rgba(215,164,90,0.5)]">
        {board.map((piece, index) => {
          const dark = (Math.floor(index / 8) + (index % 8)) % 2 === 1;
          const mine = piece && piece[0] === room.you;
          const king = Boolean(piece && piece.length === 2);
          const isTarget = targets.some((m) => m.to === index);
          const isSelected = selected === index;
          const isLast =
            state.lastMove && (state.lastMove.from === index || state.lastMove.to === index);

          return (
            <button
              key={index}
              type="button"
              onClick={() => clickSquare(index)}
              disabled={!dark}
              aria-label={`${squareName(index)}${piece ? `, ${mine ? "your piece" : "partner piece"}${king ? ", king" : ""}` : ""}`}
              className={`relative flex aspect-square items-center justify-center ${
                dark ? "bg-[#650d19]" : "bg-[#2a0a10]"
              } ${isLast ? "ring-2 ring-inset ring-[#d7a45a]/60" : ""} ${
                isSelected ? "ring-2 ring-inset ring-[#f6e8d7]" : ""
              }`}
            >
              {piece && (
                <motion.span
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className={`relative grid h-[74%] w-[74%] place-items-center rounded-full border-2 ${
                    mine
                      ? "border-[#f6e8d7]/70 bg-[#f6e8d7]"
                      : "border-[#d7a45a]/80 bg-[#b51e35]"
                  } shadow-[0_2px_0_rgba(0,0,0,0.45)]`}
                >
                  <span
                    className={`absolute inset-[18%] rounded-full border ${
                      mine ? "border-[#8b1427]/40" : "border-[#f6e8d7]/40"
                    }`}
                  />
                  {king && (
                    <Crown
                      className={`relative h-3 w-3 sm:h-4 sm:w-4 ${mine ? "text-[#8b1427]" : "text-[#f6e8d7]"}`}
                    />
                  )}
                </motion.span>
              )}
              {isTarget && !piece && (
                <span className="absolute h-2 w-2 rounded-full bg-[#d7a45a] shadow-[0_0_8px_#d7a45a]" />
              )}
              {isTarget && piece && (
                <span className="absolute inset-1 rounded-full border-2 border-[#d7a45a]/80" />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-xs text-muted">
        <span>
          <span className="font-bold text-[#f6e8d7]">Cream</span> {state.pieces?.A ?? 0} ·{" "}
          {room.players.A?.nickname ?? "Player A"}
        </span>
        <span className="opacity-40">vs</span>
        <span>
          <span className="font-bold text-[#e0808f]">Crimson</span> {state.pieces?.B ?? 0} ·{" "}
          {room.players.B?.nickname ?? "Player B"}
        </span>
      </div>

      {state.finished && (
        <GameResult
          winner={state.winner}
          note={state.winner === "draw" ? "No capture for 60 moves" : "No pieces or no legal moves left"}
        />
      )}
    </div>
  );
}
