import { useMemo, useState } from "react";
import { useRoom } from "../context/RoomContext";
import { GameResult } from "./GameResult";

const GLYPHS: Record<string, string> = {
  p: "♟", r: "♜", n: "♞", b: "♝", q: "♛", k: "♚",
  P: "♙", R: "♖", N: "♘", B: "♗", Q: "♕", K: "♔",
};

type Square = { piece: string; square: string } | null;

function parseFen(fen: string): Square[][] {
  const placement = fen.split(" ")[0] ?? "";
  const rows = placement.split("/");
  return rows.map((row, rowIndex) => {
    const cells: Square[] = [];
    let file = 0;
    for (const char of row) {
      if (/\d/.test(char)) {
        for (let i = 0; i < Number(char); i += 1) {
          cells.push(null);
          file += 1;
        }
      } else {
        const square = `${String.fromCharCode(97 + file)}${8 - rowIndex}`;
        cells.push({ piece: char, square });
        file += 1;
      }
    }
    return cells;
  });
}

export function Chess({ state }: { state: any }) {
  const { room, sendAction, restartGame } = useRoom();
  const [selected, setSelected] = useState<string | null>(null);
  const board = useMemo(() => parseFen(state.fen), [state.fen]);
  if (!room) return null;

  const legalMoves: { from: string; to: string }[] = state.legalMoves ?? [];
  const myTurn = state.turnColor === state.yourColor && !state.finished;
  const targets = selected ? legalMoves.filter((m) => m.from === selected) : [];
  const partner = room.players[room.you === "A" ? "B" : "A"];
  const name = (slot: "A" | "B") => room.players[slot]?.nickname ?? (slot === room.you ? "You" : "Partner");

  const onCell = (cell: Square, square: string) => {
    if (!myTurn) return;
    if (selected && targets.some((m) => m.to === square)) {
      sendAction({ type: "move", payload: { from: selected, to: square, promotion: "q" } });
      setSelected(null);
      return;
    }
    if (!cell) {
      setSelected(null);
      return;
    }
    const isWhite = cell.piece === cell.piece.toUpperCase();
    const myColor = state.yourColor === "w";
    setSelected(isWhite === myColor ? square : null);
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="font-semibold">
            {state.finished
              ? state.result === "draw"
                ? "Game drawn"
                : `${name(state.result as "A" | "B")} wins by checkmate`
              : myTurn
                ? state.inCheck
                  ? "You are in check!"
                  : "Your move"
                : `${partner?.nickname ?? "Partner"} is thinking…`}
          </p>
          <p className="text-xs text-muted">
            You play {state.yourColor === "w" ? "white" : "black"} · move {Math.floor((state.moveCount ?? 0) / 2) + 1}
          </p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => void restartGame()}>
          Restart
        </button>
      </div>

      <div className="mx-auto max-w-md">
        <div className="grid grid-cols-8 overflow-hidden rounded-2xl border border-[color:var(--border-strong)] shadow-soft">
          {board.map((row, rowIndex) =>
            row.map((cell, colIndex) => {
              const light = (rowIndex + colIndex) % 2 === 0;
              const square = `${String.fromCharCode(97 + colIndex)}${8 - rowIndex}`;
              const isTarget = targets.some((m) => m.to === square);
              const isSelected = selected === square;
              const isLast = state.lastMove && (state.lastMove.from === square || state.lastMove.to === square);
              return (
                <button
                  key={`${rowIndex}-${colIndex}`}
                  onClick={() => onCell(cell, square)}
                  className={`relative aspect-square ${light ? "bg-[#ddc9f5]" : "bg-[#6d3fb0]"} ${
                    isSelected ? "ring-2 ring-inset ring-amber-300" : ""
                  } ${isLast ? "after:absolute after:inset-0 after:bg-amber-300/20" : ""}`}
                  aria-label={cell ? `${cell.piece} on ${square}` : `Empty ${square}`}
                >
                  {cell && (
                    <span
                      className={`relative z-10 text-[clamp(18px,5.4vw,34px)] leading-none ${
                        cell.piece === cell.piece.toUpperCase() ? "chess-piece-light" : "text-[#1a0c2e]"
                      }`}
                    >
                      {GLYPHS[cell.piece]}
                    </span>
                  )}
                  {isTarget && (
                    <span className="absolute inset-0 m-auto h-2.5 w-2.5 rounded-full bg-emerald-300/80 ring-2 ring-emerald-200/30" />
                  )}
                  {colIndex === 0 && (
                    <span className="absolute left-1 top-0.5 text-[9px] font-bold text-black/30">{8 - rowIndex}</span>
                  )}
                </button>
              );
            }),
          )}
        </div>
        <div className="mt-3 flex items-center justify-between text-[11px] text-muted">
          <span>{name("A")} · white</span>
          <span>{state.inCheck ? "Check" : "Standard chess rules"}</span>
          <span>{name("B")} · black</span>
        </div>
      </div>

      {state.history?.length > 0 && (
        <p className="mx-auto mt-3 max-w-md truncate text-center text-[11px] text-muted">
          {state.history.join(" · ")}
        </p>
      )}

      {state.finished && (
        <GameResult
          winner={state.result}
          note={state.result === "draw" ? "Stalemate, repetition or insufficient material" : "Checkmate"}
        />
      )}
    </div>
  );
}
