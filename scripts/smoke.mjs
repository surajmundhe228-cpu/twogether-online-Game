/**
 * Two real Socket.IO clients against a running server.
 * Checks room creation, joining, chat, game sync, turn validation,
 * consent gating, reconnection and leaving.
 *
 * Usage: PORT=4100 npx tsx server/src/index.ts
 *        node scripts/smoke.mjs
 */
import { io } from "socket.io-client";

const URL = process.env.SERVER_URL || "http://127.0.0.1:4100";
let passed = 0;
const failures = [];

function check(condition, label, detail = "") {
  if (condition) {
    passed += 1;
    console.log(`PASS  ${label}`);
  } else {
    failures.push(`${label}${detail ? ` — ${detail}` : ""}`);
    console.log(`FAIL  ${label}${detail ? ` — ${detail}` : ""}`);
  }
}

const connect = () =>
  new Promise((resolve, reject) => {
    const socket = io(URL, { transports: ["websocket"], reconnection: false, timeout: 4000 });
    socket.on("connect", () => resolve(socket));
    socket.on("connect_error", reject);
  });

const emitAck = (socket, event, payload = {}) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`ack timeout for ${event}`)), 5000);
    socket.emit(event, payload, (res) => {
      clearTimeout(timer);
      resolve(res);
    });
  });

const waitState = (socket, predicate, label = "state", timeout = 5000) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.off("room:state", handler);
      reject(new Error(`timeout waiting for ${label}`));
    }, timeout);
    const handler = (state) => {
      let ok = false;
      try {
        ok = predicate(state);
      } catch {
        ok = false;
      }
      if (ok) {
        clearTimeout(timer);
        socket.off("room:state", handler);
        resolve(state);
      }
    };
    socket.on("room:state", handler);
  });

const profile = (nickname, avatar, emoji) => ({ nickname, avatar, color: "violet", emoji });

const FLEET = [
  [0, 1, 2, 3, 4],
  [20, 21, 22, 23],
  [40, 41, 42],
  [60, 61, 62],
  [80, 81],
];

let A;
let B;

const both = (predicate, label) =>
  Promise.all([waitState(A, predicate, label), waitState(B, predicate, label)]);

async function startGame(socket, gameId, label) {
  const waiting = both((s) => s.game?.id === gameId, label);
  const res = await emitAck(socket, "game:start", { gameId });
  check(res.ok, `${label} started`, res.error);
  const states = await waiting;
  return states[1];
}

async function act(socket, action, predicate, label, timeout = 5000) {
  const waiting = both(predicate, label);
  const res = await emitAck(socket, "game:action", { action });
  check(res.ok, label, res.error);
  const states = await waiting;
  return states[1];
}

async function main() {
  A = await connect();
  B = await connect();
  const C = await connect();

  const created = await emitAck(A, "room:create", { profile: profile("Luna", "fox", "💜"), theme: "midnight" });
  check(created.ok, "room created", created.error);
  const code = created.code;
  check(/^[A-Z0-9]{6}$/.test(code || ""), "room code has 6 characters", code);

  const joinWait = waitState(B, (s) => s.players?.A && s.players?.B, "both players in room");
  const joined = await emitAck(B, "room:join", { code, profile: profile("Milo", "panda", "🎮") });
  check(joined.ok, "second player joined", joined.error);
  const sessionBId = joined.sessionId;
  const room = await joinWait;
  check(room.players.A.nickname === "Luna" && room.players.B.nickname === "Milo", "both nicknames synced");

  const full = await emitAck(C, "room:join", { code, profile: profile("Third", "cat", "✨") });
  check(!full.ok && full.code === "ROOM_FULL", "third player is rejected (room full)", JSON.stringify(full));

  const missing = await emitAck(C, "room:join", { code: "ZZZZZZ", profile: profile("Lost", "cat", "✨") });
  check(!missing.ok && missing.code === "ROOM_NOT_FOUND", "unknown code is rejected", JSON.stringify(missing));

  // Chat
  const chatWait = waitState(B, (s) => s.chat.some((m) => m.text === "hello love"), "chat message");
  const chatAck = await emitAck(A, "chat:send", { text: "hello love" });
  check(chatAck.ok, "chat accepted");
  const chatRoom = await chatWait;
  check(chatRoom.chat.at(-1).nickname === "Luna", "chat is synced with the sender name");

  // Tic-tac-toe
  await startGame(A, "tictactoe", "tic-tac-toe");
  const boardAt = (index) => (s) => s.game?.state?.board?.[index] === "A";
  const oAt = (index) => (s) => s.game?.state?.board?.[index] === "B";

  const outOfTurn = await emitAck(B, "game:action", { action: { type: "place", payload: { index: 0 } } });
  check(!outOfTurn.ok, "out-of-turn move rejected");

  await act(A, { type: "place", payload: { index: 0 } }, boardAt(0), "A places X");
  const doubleMove = await emitAck(A, "game:action", { action: { type: "place", payload: { index: 8 } } });
  check(!doubleMove.ok, "second move before partner's turn rejected");
  await act(B, { type: "place", payload: { index: 3 } }, oAt(3), "B places O");
  await act(A, { type: "place", payload: { index: 1 } }, boardAt(1), "A places X again");
  await act(B, { type: "place", payload: { index: 4 } }, oAt(4), "B places O again");

  const winWait = both((s) => s.game?.finished, "tictactoe finish");
  const winningMove = await emitAck(A, "game:action", { action: { type: "place", payload: { index: 2 } } });
  check(winningMove.ok, "winning move accepted");
  const winStates = await winWait;
  check(winStates[1].game.state.winner === "A", "server detects the winner", winStates[1].game.state.winner);
  check(winStates[1].scoreboard.A === 1, "room scoreboard updated once", JSON.stringify(winStates[1].scoreboard));

  const restartWait = both((s) => s.game && !s.game.state.finished, "restarted state");
  const restarted = await emitAck(B, "game:restart", {});
  check(restarted.ok, "restart accepted", restarted.error);
  await restartWait;
  check(true, "board reset after restart");

  // Connect four
  await startGame(A, "connect4", "connect four");
  const colLen = (col, len) => (s) => s.game?.state?.board?.[col]?.length === len;
  await act(A, { type: "drop", payload: { col: 0 } }, colLen(0, 1), "A drops a disc");
  await act(B, { type: "drop", payload: { col: 1 } }, colLen(1, 1), "B drops a disc");
  await act(A, { type: "drop", payload: { col: 0 } }, colLen(0, 2), "A drops disc 2");
  await act(B, { type: "drop", payload: { col: 1 } }, colLen(1, 2), "B drops disc 2");
  await act(A, { type: "drop", payload: { col: 0 } }, colLen(0, 3), "A drops disc 3");
  await act(B, { type: "drop", payload: { col: 1 } }, colLen(1, 3), "B drops disc 3");
  const c4Win = await act(A, { type: "drop", payload: { col: 0 } }, (s) => s.game?.state?.finished, "connect four finish");
  check(c4Win.game.state.winner === "A", "connect four vertical win detected");

  // RPS
  await startGame(A, "rps", "rock paper scissors");
  const secretWait = waitState(A, (s) => s.game?.state?.yourPick === "rock", "secret pick");
  await emitAck(A, "game:action", { action: { type: "pick", payload: { value: "rock" } } });
  const secret = await secretWait;
  check(secret.game.state.picks === null, "picks stay hidden before both choose");
  const revealWait = both((s) => s.game?.state?.revealed, "rps reveal");
  await emitAck(B, "game:action", { action: { type: "pick", payload: { value: "scissors" } } });
  const rps = (await revealWait)[1];
  check(rps.game.state.roundWinner === "A", "rps round winner correct");
  check(rps.game.state.scores.A === 1, "rps score updated");

  // Prompt game
  await startGame(B, "would-you-rather", "would you rather");
  const wyrWait = both((s) => s.game?.state?.reveal, "wyr reveal");
  const partialWait = waitState(A, (s) => s.game?.state?.yourAnswer === 0, "first answer");
  const a1 = await emitAck(A, "game:action", { action: { type: "answer", payload: { value: 0 } } });
  check(a1.ok, "first answer accepted", a1.error);
  const partial = await partialWait;
  check(partial.game.state.reveal === false, "first answer waits for the partner");
  const b1 = await emitAck(B, "game:action", { action: { type: "answer", payload: { value: 0 } } });
  check(b1.ok, "second answer accepted", b1.error);
  const wyr = (await wyrWait)[1];
  check(wyr.game.state.scores.A === 1 && wyr.game.state.scores.B === 1, "matching answers score for both");

  const nextWait = both((s) => s.game?.state?.reveal === false, "wyr next");
  await emitAck(A, "game:action", { action: { type: "next" } });
  await nextWait;
  const skipWait = both((s) => s.game?.state?.reveal === true, "wyr skip");
  await emitAck(B, "game:action", { action: { type: "skip-round" } });
  const skipped = (await skipWait)[1];
  check(skipped.game.state.scores.A === 1 && skipped.game.state.scores.B === 1, "skipped card adds no points");

  // Chess
  await startGame(A, "chess", "chess");
  const chessAck = await emitAck(A, "game:action", { action: { type: "move", payload: { from: "e2", to: "e4" } } });
  check(chessAck.ok, "chess e2-e4 accepted", chessAck.error);
  const chessBad = await emitAck(A, "game:action", { action: { type: "move", payload: { from: "e7", to: "e5" } } });
  check(!chessBad.ok, "chess rejects moving the opponent's piece");
  const chessWait = both((s) => s.game?.state?.moveCount === 2, "chess two moves");
  await emitAck(B, "game:action", { action: { type: "move", payload: { from: "e7", to: "e5" } } });
  const chess = (await chessWait)[1];
  check(chess.game.state.fen.includes("4P3"), "chess fen synced after two moves");

  // Battleship
  await startGame(A, "battleship", "battleship");
  const badFleet = await emitAck(A, "game:action", { action: { type: "place", payload: { ships: [[0, 1, 2]] } } });
  check(!badFleet.ok, "incomplete fleet rejected");
  await emitAck(A, "game:action", { action: { type: "place", payload: { ships: FLEET } } });
  const battleWait = both((s) => s.game?.state?.phase === "battle", "battle phase");
  await emitAck(B, "game:action", { action: { type: "place", payload: { ships: FLEET } } });
  await battleWait;
  check(true, "both fleets placed, battle begins");

  const shotWait = both((s) => s.game?.state?.lastShot?.cell === 0, "shot result");
  await emitAck(A, "game:action", { action: { type: "fire", payload: { cell: 0 } } });
  const shot = (await shotWait)[0].game.state;
  check(shot.lastShot.hit === true, "battleship hit detected");
  check(shot.turn === "A", "hit keeps the turn");
  check(shot.yourShips.length > 0, "own ships are visible to owner");

  // Adult consent gate
  const blocked = await emitAck(A, "game:start", { gameId: "intimacy" });
  check(!blocked.ok && blocked.code === "ADULT_CONSENT_REQUIRED", "adult game blocked without consent", JSON.stringify(blocked));

  // Reconnection
  const offlineWait = waitState(A, (s) => s.players?.B?.connected === false, "B offline");
  B.disconnect();
  await offlineWait;
  check(true, "partner offline state broadcast");

  const B2 = await connect();
  const onlineWait = waitState(A, (s) => s.players?.B?.connected === true, "B back online");
  const reconnected = await emitAck(B2, "room:reconnect", { code, sessionId: sessionBId });
  check(reconnected.ok, "reconnect restores the session", reconnected.error);
  check(reconnected.ok && reconnected.room.game?.id === "battleship", "game state restored after reconnect");
  await onlineWait;
  check(true, "partner online state restored");

  // Leave
  const leaveWait = waitState(A, (s) => s.players && !s.players.B, "B left");
  await emitAck(B2, "room:leave", {});
  const afterLeave = await leaveWait;
  check(!afterLeave.game, "game cleared when a player leaves");
  await emitAck(A, "room:leave", {});

  A.disconnect();
  B2.disconnect();
  C.disconnect();

  console.log(`\n${passed} checks passed, ${failures.length} failed.`);
  if (failures.length) {
    console.log("\nFailures:");
    failures.forEach((f) => console.log(` - ${f}`));
    process.exit(1);
  }
  process.exit(0);
}

main().catch((error) => {
  console.error("SMOKE ERROR:", error.message);
  process.exit(1);
});
