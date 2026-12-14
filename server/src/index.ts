import express from "express";
import cors from "cors";
import http from "node:http";
import path from "node:path";
import fs from "node:fs";
import { Server } from "socket.io";
import { config } from "./config";
import { roomStore } from "./rooms/store";
import { registerSocketHandlers } from "./sockets";

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));
app.use(
  cors({
    origin: config.origins.includes("*") ? true : config.origins,
    credentials: false,
  }),
);

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, rooms: roomStore.size, uptime: Math.round(process.uptime()) });
});

app.use("/api", (_req, res) => {
  res.status(404).json({ ok: false, error: "Not found" });
});

const clientDist = path.resolve(__dirname, "../../client/dist");
if (config.isProd && fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get("*", (_req, res) => res.sendFile(path.join(clientDist, "index.html")));
}

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: config.origins.includes("*") ? true : config.origins,
    methods: ["GET", "POST"],
  },
  maxHttpBufferSize: 1e6,
  pingTimeout: 25_000,
  pingInterval: 20_000,
});

registerSocketHandlers(io);

setInterval(() => roomStore.sweep(), 60_000).unref();

server.listen(config.port, () => {
  console.log(`[twogether] server listening on http://localhost:${config.port}`);
  console.log(`[twogether] allowed origins: ${config.origins.join(", ")}`);
});
