import { io } from "socket.io-client";

const URL = process.env.SERVER_URL || "http://127.0.0.1:4000";
const connect = () =>
  new Promise((resolve, reject) => {
    const socket = io(URL, { transports: ["websocket"], reconnection: false, timeout: 5000 });
    socket.on("connect", () => resolve(socket));
    socket.on("connect_error", reject);
  });
const ack = (socket, event, payload = {}) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${event} timeout`)), 5000);
    socket.emit(event, payload, (res) => {
      clearTimeout(timer);
      resolve(res);
    });
  });
const stateOf = (socket) => new Promise((resolve) => socket.once("room:state", resolve));
const waitGame = (socket, id) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("no checkers state")), 5000);
    const onState = (state) => {
      if (state.game?.id === id) {
        clearTimeout(timer);
        socket.off("room:state", onState);
        resolve(state);
      }
    };
    socket.on("room:state", onState);
  });

const a = await connect();
const b = await connect();
const created = await ack(a, "room:create", {
  profile: { nickname: "Luna", avatar: "fox", color: "amber", emoji: "*" },
  theme: "midnight",
});
if (!created.ok) throw new Error(created.error);
const code = created.code;
await ack(b, "room:join", {
  code,
  profile: { nickname: "Milo", avatar: "panda", color: "rose", emoji: "*" },
});

const ready = [waitGame(a, "checkers"), waitGame(b, "checkers")];
const started = await ack(a, "game:start", { gameId: "checkers" });
const [sa] = await Promise.all(ready).catch(() => [null]);
if (!started.ok) throw new Error(started.error);

const firstMoves = sa.game.state.legalMoves;
if (firstMoves.length !== 7) throw new Error(`expected 7 opening moves, got ${firstMoves.length}`);

const syncB = waitGame(b, "checkers");
const move = await ack(a, "game:action", {
  action: { type: "move", payload: { from: firstMoves[0].from, to: firstMoves[0].to } },
});
if (!move.ok) throw new Error(move.error);

const afterB = await syncB;
if (afterB.game.state.turn !== "B") throw new Error("turn did not pass to B");
if (afterB.game.state.legalMoves.length === 0) throw new Error("B has no replies");

const wrong = await ack(a, "game:action", {
  action: { type: "move", payload: { from: firstMoves[0].from, to: firstMoves[0].to } },
});
if (wrong.ok) throw new Error("out-of-turn move was accepted");

const restart = await ack(a, "game:restart");
if (!restart.ok) throw new Error("restart failed");

console.log("checkers socket check passed:", code);
a.close();
b.close();
