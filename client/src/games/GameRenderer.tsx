import { GAME_MAP } from "../lib/catalog";
import { TicTacToe } from "./TicTacToe";
import { ConnectFour } from "./ConnectFour";
import { RockPaperScissors } from "./RockPaperScissors";
import { Chess } from "./Chess";
import { Checkers } from "./Checkers";
import { Battleship } from "./Battleship";
import { PromptGame } from "./PromptGame";
import { TwoTruths } from "./TwoTruths";
import { MemoryGame } from "./MemoryGame";
import { DrawGuess } from "./DrawGuess";

export function GameRenderer({ gameId, state }: { gameId: string; state: any }) {
  const meta = GAME_MAP[gameId];
  const engine = meta?.engine;
  switch (engine) {
    case "tictactoe":
      return <TicTacToe state={state} />;
    case "connect4":
      return <ConnectFour state={state} />;
    case "rps":
      return <RockPaperScissors state={state} />;
    case "chess":
      return <Chess state={state} />;
    case "checkers":
      return <Checkers state={state} />;
    case "battleship":
      return <Battleship state={state} />;
    case "memory":
      return <MemoryGame state={state} />;
    case "drawguess":
      return <DrawGuess state={state} />;
    case "two-truths":
      return <TwoTruths state={state} />;
    case "prompts":
      return <PromptGame state={state} />;
    default:
      return (
        <div className="py-10 text-center text-sm text-muted">
          This game is not available. Return to the room and choose another game.
        </div>
      );
  }
}
