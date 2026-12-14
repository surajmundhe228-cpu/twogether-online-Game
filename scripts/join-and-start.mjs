import { io } from "socket.io-client";

const URL = process.env.SERVER_URL || "http://127.0.0.1:4000";
const code = process.argv[2];
const gameId = process.argv[3] || "checkers";
const nickname = process.argv[4] || "Milo";

if (!code) {
  console.error("usage: node scripts/join-and-start.mjs CODE [GAME] [NICKNAME]");
  process.exit(1);
}

const socket = io(URL, { transports: ["websocket"], reconnection: true });
const ack = (event, payload = {}) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${event} timeout`)), 6000);
    socket.emit(event, payload, (res) => {
      clearTimeout(timer);
      resolve(res);
    });
  });

socket.on("connect", async () => {
  try {
    const joined = await ack("room:join", {
      code,
      profile: { nickname, avatar: "panda", color: "rose", emoji: "*" },
    });
    console.log("join:", joined.ok ? "ok" : joined.error);
    if (!joined.ok) process.exit(1);
    const started = await ack("game:start", { gameId });
    console.log("start:", started.ok ? "ok" : started.error);
    console.log("READY");
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
});

socket.on("disconnect", () => console.log("partner disconnected"));

setTimeout(() => {
  console.log("leaving after timeout");
  process.exit(0);
}, 240000);
