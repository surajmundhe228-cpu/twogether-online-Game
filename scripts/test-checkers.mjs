import assert from "node:assert/strict";
import { checkers } from "../server/dist/games/checkers.js";

const state = checkers.init({ players: ["A", "B"], names: { A: "Luna", B: "Milo" } });

// Opening position: A has 12 pieces and can only move forward.
let view = checkers.view(state, "A");
assert.equal(view.pieces.A, 12);
assert.equal(view.pieces.B, 12);
assert.ok(view.legalMoves.every((m) => m.to < m.from), "A moves up the board");
assert.equal(view.legalMoves.length, 7, "seven legal opening moves for A");

const start = view.legalMoves[0];
assert.equal(checkers.action(state, { type: "move", payload: { from: start.from, to: start.to } }, "B").ok, false, "wrong turn rejected");
assert.equal(checkers.action(state, { type: "move", payload: { from: 0, to: 0 } }, "A").ok, false, "bad move rejected");
assert.equal(checkers.action(state, { type: "move", payload: { from: start.from, to: start.to } }, "A").ok, true);
assert.equal(state.turn, "B");

// Capture: build a small position by hand.
const custom = {
  board: Array(64).fill(null),
  turn: "A",
  starter: "A",
  finished: false,
  winner: null,
  lastMove: null,
  moves: 0,
  sinceCapture: 0,
};
const at = (row, col) => row * 8 + col;
custom.board[at(5, 0)] = "A";
custom.board[at(4, 1)] = "B";
custom.board[at(7, 6)] = "B";
Object.assign(state, custom);

view = checkers.view(state, "A");
assert.equal(view.mustCapture, true);
assert.deepEqual(view.legalMoves, [{ from: at(5, 0), to: at(3, 2), capture: at(4, 1) }]);
assert.equal(checkers.action(state, { type: "move", payload: { from: at(5, 0), to: at(4, 1) } }, "A").ok, false, "must capture");
assert.equal(checkers.action(state, { type: "move", payload: { from: at(5, 0), to: at(3, 2) } }, "A").ok, true);
assert.equal(state.board[at(4, 1)], null, "captured piece removed");
assert.equal(state.board[at(3, 2)], "A");

// Promotion reaches the last row and makes a king.
const promote = {
  board: Array(64).fill(null),
  turn: "A",
  starter: "A",
  finished: false,
  winner: null,
  lastMove: null,
  moves: 0,
  sinceCapture: 0,
};
promote.board[at(1, 2)] = "A";
promote.board[at(7, 7)] = "B";
Object.assign(state, promote);
assert.equal(checkers.action(state, { type: "move", payload: { from: at(1, 2), to: at(0, 1) } }, "A").ok, true);
assert.equal(state.board[at(0, 1)], "AK", "king created");

// Blocking the last piece ends the game.
const finish = {
  board: Array(64).fill(null),
  turn: "A",
  starter: "A",
  finished: false,
  winner: null,
  lastMove: null,
  moves: 0,
  sinceCapture: 0,
};
finish.board[at(6, 1)] = "A";
finish.board[at(7, 7)] = "B";
Object.assign(state, finish);
assert.equal(checkers.action(state, { type: "move", payload: { from: at(6, 1), to: at(5, 0) } }, "A").ok, true);
assert.equal(state.finished, true);
assert.equal(state.winner, "A", "B has no legal reply");

console.log("checkers: all checks passed");
