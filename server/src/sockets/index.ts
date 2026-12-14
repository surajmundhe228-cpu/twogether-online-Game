import type { Server, Socket } from "socket.io";
import { randomUUID } from "node:crypto";
import type { Player, Room, Slot } from "../types";
import { roomStore } from "../rooms/store";
import { normalizeCode } from "../rooms/codes";
import { buildRoomView } from "../rooms/view";
import { getGame, gameLabel, PLAYABLE_IDS } from "../games/registry";
import { SPICY_DECKS } from "../games/decks";
import { limiter } from "../utils/rateLimit";
import {
  cleanText,
  isRoomCode,
  parseProfile,
  safePayload,
  THEMES,
  COLORS,
  AVATARS,
  EMOJIS,
} from "../utils/validate";

type Ack = (response: any) => void;
const noop: Ack = () => {};
const fail = (error: string, code = "ERROR") => ({ ok: false, error, code });

const MAX_CHAT = 200;

function systemMessage(room: Room, text: string) {
  room.chat.push({
    id: randomUUID(),
    slot: "system",
    nickname: "Twogether",
    avatar: "crown",
    text,
    at: Date.now(),
    kind: "system",
  });
  if (room.chat.length > MAX_CHAT) room.chat.splice(0, room.chat.length - MAX_CHAT);
}

function attach(socket: Socket, io: Server, room: Room, slot: Slot) {
  const player = room.players[slot];
  if (!player) return;
  player.socketId = socket.id;
  player.connected = true;
  player.lastSeen = Date.now();
  socket.data.roomId = room.id;
  socket.data.slot = slot;
  socket.data.sessionId = player.sessionId;
  socket.join(`room:${room.id}`);
  room.lastActivity = Date.now();
  void io;
}

function detach(socket: Socket) {
  const roomId = socket.data.roomId as string | undefined;
  if (!roomId) return undefined;
  const room = roomStore.getById(roomId);
  socket.data.roomId = undefined;
  if (!room) return undefined;
  const slot = socket.data.slot as Slot | undefined;
  socket.leave(`room:${roomId}`);
  socket.data.slot = undefined;
  if (!slot) return room;
  const player = room.players[slot];
  if (player && player.socketId === socket.id) {
    player.connected = false;
    player.socketId = null;
    player.lastSeen = Date.now();
  }
  return room;
}

function sendTyping(io: Server, room: Room, from: Slot, typing: boolean) {
  const partner = room.players[from === "A" ? "B" : "A"];
  if (partner?.socketId) io.to(partner.socketId).emit("chat:typing", { slot: from, typing });
}

export function registerSocketHandlers(io: Server) {
  const broadcast = (room: Room) => {
    (["A", "B"] as Slot[]).forEach((slot) => {
      const player = room.players[slot];
      if (player?.connected && player.socketId) {
        io.to(player.socketId).emit("room:state", buildRoomView(room, slot));
      }
    });
  };

  const ip = (socket: Socket) => socket.handshake.address || "unknown";

  io.on("connection", (socket) => {
    const createRoom = (payload: any, ack: Ack = noop) => {
      if (!limiter.hit(`create:${ip(socket)}`, 6, 10 * 60 * 1000)) {
        return ack(fail("Too many rooms from this connection. Try again in a few minutes.", "RATE_LIMITED"));
      }
      const parsed = parseProfile(payload?.profile);
      if (!parsed.ok) return ack(fail(parsed.error, "BAD_PROFILE"));

      const oldSlot = socket.data.slot as Slot | undefined;
      const previous = detach(socket);
      if (previous && oldSlot && previous.players[oldSlot]) {
        if (previous.game) previous.game = null;
        roomStore.removePlayer(previous, oldSlot);
      }

      const room = roomStore.create();
      const theme = THEMES.includes(payload?.theme) ? payload.theme : "midnight";
      room.theme = theme;
      const player = roomStore.addPlayer(room, parsed.profile);
      if (!player) return ack(fail("Room could not be created.", "SERVER_ERROR"));
      attach(socket, io, room, player.slot);
      systemMessage(room, `${player.nickname} created the room.`);
      const view = buildRoomView(room, player.slot);
      ack({ ok: true, code: room.code, sessionId: player.sessionId, room: view });
      broadcast(room);
    };

    const joinRoom = (payload: any, ack: Ack = noop) => {
      if (!limiter.hit(`join:${ip(socket)}`, 20, 60 * 1000)) {
        return ack(fail("Too many join attempts. Please wait a minute.", "RATE_LIMITED"));
      }
      const parsed = parseProfile(payload?.profile);
      if (!parsed.ok) return ack(fail(parsed.error, "BAD_PROFILE"));
      const code = normalizeCode(payload?.code);
      if (!code) return ack(fail("Enter the 6-character room code.", "BAD_CODE"));

      const room = roomStore.getByCode(code);
      if (!room) return ack(fail("That room does not exist or has expired.", "ROOM_NOT_FOUND"));
      if (room.players.B) {
        return ack(fail("This room is already full.", "ROOM_FULL"));
      }
      if (room.players.A?.sessionId === payload?.sessionId) {
        return ack(fail("You are already the host of this room.", "ALREADY_IN_ROOM"));
      }

      const player = roomStore.addPlayer(room, parsed.profile);
      if (!player) return ack(fail("This room is already full.", "ROOM_FULL"));

      if (room.game) {
        // A fresh guest cannot inherit an in-progress private game.
        room.game = null;
        systemMessage(room, "A new guest arrived, so the table was reset.");
      }
      attach(socket, io, room, player.slot);
      systemMessage(room, `${player.nickname} joined the room.`);
      const view = buildRoomView(room, player.slot);
      ack({ ok: true, code: room.code, sessionId: player.sessionId, room: view });
      broadcast(room);
    };

    const reconnect = (payload: any, ack: Ack = noop) => {
      if (!limiter.hit(`reconnect:${ip(socket)}`, 30, 60 * 1000)) {
        return ack(fail("Too many reconnect attempts. Please wait.", "RATE_LIMITED"));
      }
      const code = normalizeCode(payload?.code);
      const sessionId = typeof payload?.sessionId === "string" ? payload.sessionId : "";
      if (!code || !sessionId) return ack(fail("No session to restore.", "NO_SESSION"));
      const room = roomStore.getByCode(code);
      if (!room) return ack(fail("That room does not exist or has expired.", "ROOM_NOT_FOUND"));

      const slot = (["A", "B"] as Slot[]).find((s) => room.players[s]?.sessionId === sessionId);
      if (!slot) return ack(fail("This session no longer belongs to the room.", "SESSION_INVALID"));

      const existing = room.players[slot]!;
      if (existing.socketId && existing.socketId !== socket.id) {
        // Replace the stale socket but keep the seat.
        existing.connected = false;
      }
      attach(socket, io, room, slot);
      const view = buildRoomView(room, slot);
      ack({ ok: true, code: room.code, sessionId, room: view });
      broadcast(room);
      const partner = room.players[slot === "A" ? "B" : "A"];
      if (partner?.socketId) io.to(partner.socketId).emit("room:partner-reconnected", { slot });
    };

    socket.on("room:create", createRoom);
    socket.on("room:join", joinRoom);
    socket.on("room:reconnect", reconnect);

    socket.on("room:leave", (_payload, ack: Ack = noop) => {
      const slot = socket.data.slot as Slot | undefined;
      const room = detach(socket);
      if (!room) return ack({ ok: true });
      const leaving = slot ? room.players[slot] : undefined;
      if (slot) {
        if (room.game) room.game = null;
        roomStore.removePlayer(room, slot);
      }
      socket.emit("room:closed", { reason: "left" });
      if (!roomStore.isEmpty(room)) {
        if (leaving) systemMessage(room, `${leaving.nickname} left the room. The table was reset.`);
        broadcast(room);
      }
      ack({ ok: true });
    });

    socket.on("profile:update", (payload, ack: Ack = noop) => {
      const room = socket.data.roomId ? roomStore.getById(socket.data.roomId) : undefined;
      const slot = socket.data.slot as Slot | undefined;
      if (!room || !slot || !room.players[slot]) return ack(fail("Join a room first.", "NOT_IN_ROOM"));
      const player = room.players[slot]!;
      const data = safePayload(payload);
      if (typeof data.nickname === "string") {
        const nickname = cleanText(data.nickname, 18);
        if (nickname.length < 2) return ack(fail("Nickname is too short.", "BAD_PROFILE"));
        player.nickname = nickname;
      }
      if (typeof data.avatar === "string" && AVATARS.includes(data.avatar)) player.avatar = data.avatar;
      if (typeof data.color === "string" && COLORS.includes(data.color)) player.color = data.color;
      if (typeof data.emoji === "string" && EMOJIS.includes(data.emoji)) player.emoji = data.emoji;
      room.lastActivity = Date.now();
      broadcast(room);
      ack({ ok: true });
    });

    socket.on("room:theme", (payload, ack: Ack = noop) => {
      const room = socket.data.roomId ? roomStore.getById(socket.data.roomId) : undefined;
      if (!room || !socket.data.slot) return ack(fail("Join a room first.", "NOT_IN_ROOM"));
      if (!limiter.hit(`theme:${socket.id}`, 20, 60 * 1000)) return ack(fail("Slow down.", "RATE_LIMITED"));
      const theme = safePayload(payload).theme;
      if (typeof theme !== "string" || !THEMES.includes(theme)) return ack(fail("Unknown theme.", "BAD_THEME"));
      room.theme = theme;
      room.lastActivity = Date.now();
      broadcast(room);
      ack({ ok: true });
    });

    socket.on("room:adult-consent", (payload, ack: Ack = noop) => {
      const room = socket.data.roomId ? roomStore.getById(socket.data.roomId) : undefined;
      const slot = socket.data.slot as Slot | undefined;
      if (!room || !slot || !room.players[slot]) return ack(fail("Join a room first.", "NOT_IN_ROOM"));
      const consent = safePayload(payload).consent === true;
      room.players[slot]!.adultConsent = consent;
      if (!consent && room.game && SPICY_DECKS.has(room.game.id)) {
        room.game = null;
        systemMessage(room, "18+ consent was withdrawn. The adult game closed.");
      }
      room.lastActivity = Date.now();
      broadcast(room);
      ack({ ok: true });
    });

    socket.on("chat:send", (payload, ack: Ack = noop) => {
      const room = socket.data.roomId ? roomStore.getById(socket.data.roomId) : undefined;
      const slot = socket.data.slot as Slot | undefined;
      if (!room || !slot || !room.players[slot]) return ack(fail("Join a room first.", "NOT_IN_ROOM"));
      if (!limiter.hit(`chat:${socket.id}`, 15, 10 * 1000)) {
        return ack(fail("You are sending messages too fast.", "RATE_LIMITED"));
      }
      const text = cleanText(safePayload(payload).text, 280);
      if (!text) return ack(fail("Message is empty.", "EMPTY"));
      const player = room.players[slot]!;
      room.chat.push({
        id: randomUUID(),
        slot,
        nickname: player.nickname,
        avatar: player.avatar,
        text,
        at: Date.now(),
        kind: "text",
      });
      if (room.chat.length > MAX_CHAT) room.chat.splice(0, room.chat.length - MAX_CHAT);
      room.lastActivity = Date.now();
      broadcast(room);
      ack({ ok: true });
    });

    socket.on("chat:reaction", (payload, ack: Ack = noop) => {
      const room = socket.data.roomId ? roomStore.getById(socket.data.roomId) : undefined;
      const slot = socket.data.slot as Slot | undefined;
      if (!room || !slot) return ack(fail("Join a room first.", "NOT_IN_ROOM"));
      if (!limiter.hit(`react:${socket.id}`, 12, 10 * 1000)) return ack(fail("Slow down.", "RATE_LIMITED"));
      const emoji = cleanText(safePayload(payload).emoji, 8);
      if (!emoji) return ack(fail("Pick an emoji.", "EMPTY"));
      const allowed = ["💜", "😘", "😂", "🔥", "👏", "😮", "🥺", "🎉"];
      if (!allowed.includes(emoji)) return ack(fail("That reaction is not available.", "BAD_EMOJI"));
      (["A", "B"] as Slot[]).forEach((s) => {
        const player = room.players[s];
        if (player?.socketId) io.to(player.socketId).emit("room:reaction", { slot, emoji });
      });
      room.lastActivity = Date.now();
      ack({ ok: true });
    });

    socket.on("chat:typing", (payload) => {
      const room = socket.data.roomId ? roomStore.getById(socket.data.roomId) : undefined;
      const slot = socket.data.slot as Slot | undefined;
      if (!room || !slot) return;
      if (!limiter.hit(`typing:${socket.id}`, 30, 10 * 1000)) return;
      sendTyping(io, room, slot, safePayload(payload).typing === true);
    });

    socket.on("chat:clear", (_payload, ack: Ack = noop) => {
      const room = socket.data.roomId ? roomStore.getById(socket.data.roomId) : undefined;
      const slot = socket.data.slot as Slot | undefined;
      if (!room || !slot || !room.players[slot]) return ack(fail("Join a room first.", "NOT_IN_ROOM"));
      if (!limiter.hit(`clear:${socket.id}`, 3, 60 * 1000)) return ack(fail("Wait before clearing again.", "RATE_LIMITED"));
      room.chat = [];
      room.lastChatClear = Date.now();
      systemMessage(room, "Chat history was cleared for both players.");
      room.lastActivity = Date.now();
      broadcast(room);
      ack({ ok: true });
    });

    socket.on("game:start", (payload, ack: Ack = noop) => {
      const room = socket.data.roomId ? roomStore.getById(socket.data.roomId) : undefined;
      const slot = socket.data.slot as Slot | undefined;
      if (!room || !slot || !room.players[slot]) return ack(fail("Join a room first.", "NOT_IN_ROOM"));
      if (!limiter.hit(`start:${socket.id}`, 12, 60 * 1000)) return ack(fail("Slow down.", "RATE_LIMITED"));
      const data = safePayload(payload);
      const gameId = typeof data.gameId === "string" ? data.gameId : "";
      if (!PLAYABLE_IDS.has(gameId)) return ack(fail("That game is not available.", "GAME_NOT_FOUND"));

      const partner = room.players[slot === "A" ? "B" : "A"];
      if (!partner) return ack(fail("Wait for your partner to join first.", "WAITING_FOR_PARTNER"));
      if (!partner.connected) return ack(fail("Your partner is offline right now.", "PARTNER_OFFLINE"));
      if (SPICY_DECKS.has(gameId)) {
        if (!room.players.A?.adultConsent || !room.players.B?.adultConsent) {
          return ack(fail("Both players must confirm they are 18 or older.", "ADULT_CONSENT_REQUIRED"));
        }
      }

      const engine = getGame(gameId);
      if (!engine) return ack(fail("That game is not available.", "GAME_NOT_FOUND"));
      const names = {
        A: room.players.A?.nickname ?? "Player 1",
        B: room.players.B?.nickname ?? "Player 2",
      };
      const options = {
        deckId: gameId,
        bestOf: [3, 5].includes(Number(data.options?.bestOf)) ? Number(data.options.bestOf) : 3,
        customCards: Array.isArray(data.options?.customCards) ? data.options.customCards.slice(0, 8) : [],
      };
      room.game = {
        id: gameId,
        state: engine.init({ players: ["A", "B"], names, options }),
        startedAt: Date.now(),
        finished: false,
        scoreApplied: false,
      };
      systemMessage(room, `${room.players[slot]!.nickname} started ${gameLabel(gameId)}.`);
      room.lastActivity = Date.now();
      broadcast(room);
      ack({ ok: true });
    });

    socket.on("game:action", (payload, ack: Ack = noop) => {
      const room = socket.data.roomId ? roomStore.getById(socket.data.roomId) : undefined;
      const slot = socket.data.slot as Slot | undefined;
      if (!room || !slot || !room.players[slot]) return ack(fail("Join a room first.", "NOT_IN_ROOM"));
      if (!room.game) return ack(fail("No game is running.", "NO_GAME"));
      if (!limiter.hit(`action:${socket.id}`, 50, 5 * 1000)) return ack(fail("Too many actions.", "RATE_LIMITED"));

      const data = safePayload(payload);
      const action = safePayload(data.action);
      const type = typeof action.type === "string" ? action.type.slice(0, 32) : "";
      if (!type) return ack(fail("Bad action.", "BAD_ACTION"));
      const engine = getGame(room.game.id);
      if (!engine) return ack(fail("Game not found.", "GAME_NOT_FOUND"));

      const result = engine.action(room.game.state, { type, payload: action.payload }, slot);
      if (process.env.DEBUG_ACTIONS === "1") {
        console.log("[action]", room.game.id, slot, type, JSON.stringify(action.payload ?? {}), result.ok ? "ok" : `rejected: ${result.error}`);
      }
      if (!result.ok) return ack(fail(result.error, "MOVE_REJECTED"));

      const finished = engine.finished(room.game.state);
      const winner = engine.winner(room.game.state);
      room.game.finished = finished;
      if (finished && !room.game.scoreApplied) {
        room.game.scoreApplied = true;
        if (winner === "A" || winner === "B") room.scoreboard[winner] += 1;
      }
      room.lastActivity = Date.now();
      if (finished) {
        const label = winner === "draw" ? "A draw" : `${room.players[winner as Slot]?.nickname ?? "Someone"} won`;
        systemMessage(room, `${label} the last round.`);
      }
      broadcast(room);
      ack({ ok: true });
    });

    socket.on("game:restart", (_payload, ack: Ack = noop) => {
      const room = socket.data.roomId ? roomStore.getById(socket.data.roomId) : undefined;
      const slot = socket.data.slot as Slot | undefined;
      if (!room || !slot || !room.game) return ack(fail("No game to restart.", "NO_GAME"));
      if (typeof socket.data.sessionId !== "string") return ack(fail("Session lost.", "NO_SESSION"));
      if (!limiter.hit(`restart:${socket.id}`, 10, 60 * 1000)) return ack(fail("Slow down.", "RATE_LIMITED"));
      const partner = room.players[slot === "A" ? "B" : "A"];
      if (!partner?.connected) return ack(fail("Your partner is offline.", "PARTNER_OFFLINE"));
      const engine = getGame(room.game.id);
      if (!engine) return ack(fail("Game not found.", "GAME_NOT_FOUND"));
      const names = {
        A: room.players.A?.nickname ?? "Player 1",
        B: room.players.B?.nickname ?? "Player 2",
      };
      room.game = {
        id: room.game.id,
        state: engine.init({ players: ["A", "B"], names, options: { deckId: room.game.id } }),
        startedAt: Date.now(),
        finished: false,
        scoreApplied: false,
      };
      room.lastActivity = Date.now();
      broadcast(room);
      ack({ ok: true });
    });

    socket.on("game:exit", (_payload, ack: Ack = noop) => {
      const room = socket.data.roomId ? roomStore.getById(socket.data.roomId) : undefined;
      const slot = socket.data.slot as Slot | undefined;
      if (!room || !slot) return ack(fail("Join a room first.", "NOT_IN_ROOM"));
      if (!room.game) return ack({ ok: true });
      room.game = null;
      systemMessage(room, `${room.players[slot]?.nickname ?? "A player"} returned to the room.`);
      room.lastActivity = Date.now();
      broadcast(room);
      ack({ ok: true });
    });

    socket.on("disconnect", () => {
      const room = detach(socket);
      if (!room) return;
      limiter.clear(`${socket.id}`);
      if (roomStore.isEmpty(room)) {
        roomStore.remove(room);
        return;
      }
      const slot = (["A", "B"] as Slot[]).find((s) => room.players[s] && !room.players[s]!.connected);
      const player = slot ? room.players[slot] : undefined;
      if (player) {
        const partner = room.players[slot === "A" ? "B" : "A"];
        if (partner?.socketId) {
          io.to(partner.socketId).emit("room:partner-offline", {
            slot,
            nickname: player.nickname,
            message: `${player.nickname} lost connection. The seat is saved for a few minutes.`,
          });
        }
      }
      broadcast(room);
    });
  });
}
