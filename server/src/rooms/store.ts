import { randomUUID } from "node:crypto";
import type { Player, Room, Slot } from "../types";
import { config } from "../config";
import { generateCode } from "./codes";

/**
 * In-memory room store. Rooms are private, short lived and never written to disk.
 * For multiple server instances, replace this module with a Redis-backed store
 * (see README) and use the Socket.IO Redis adapter.
 */
class RoomStore {
  private rooms = new Map<string, Room>();
  private byCode = new Map<string, string>();

  get size() {
    return this.rooms.size;
  }

  getById(id: string): Room | undefined {
    return this.rooms.get(id);
  }

  getByCode(code: string): Room | undefined {
    const id = this.byCode.get(code.toUpperCase());
    return id ? this.rooms.get(id) : undefined;
  }

  findBySession(sessionId: string): Room | undefined {
    for (const room of this.rooms.values()) {
      const match = Object.values(room.players).some((p) => p?.sessionId === sessionId);
      if (match) return room;
    }
    return undefined;
  }

  create(): Room {
    const code = generateCode((c) => this.byCode.has(c));
    const now = Date.now();
    const room: Room = {
      id: randomUUID(),
      code,
      createdAt: now,
      lastActivity: now,
      theme: "midnight",
      players: {},
      game: null,
      chat: [],
      scoreboard: { A: 0, B: 0 },
      lastChatClear: 0,
    };
    this.rooms.set(room.id, room);
    this.byCode.set(code, room.id);
    return room;
  }

  addPlayer(room: Room, profile: Omit<Player, "slot" | "sessionId" | "socketId" | "connected" | "lastSeen" | "adultConsent">): Player | null {
    const slot: Slot | null = !room.players.A ? "A" : !room.players.B ? "B" : null;
    if (!slot) return null;
    const player: Player = {
      ...profile,
      slot,
      sessionId: randomUUID(),
      socketId: null,
      connected: false,
      lastSeen: Date.now(),
      adultConsent: false,
    };
    room.players[slot] = player;
    room.lastActivity = Date.now();
    return player;
  }

  isEmpty(room: Room) {
    return !room.players.A && !room.players.B;
  }

  onlineCount(room: Room) {
    return Object.values(room.players).filter((p) => p?.connected).length;
  }

  remove(room: Room) {
    this.rooms.delete(room.id);
    this.byCode.delete(room.code);
  }

  /** Remove a player and their seat. If the room is empty, delete it at once. */
  removePlayer(room: Room, slot: Slot) {
    delete room.players[slot];
    if (this.isEmpty(room)) this.remove(room);
    else room.lastActivity = Date.now();
  }

  sweep() {
    const now = Date.now();
    for (const room of [...this.rooms.values()]) {
      const idle = now - room.lastActivity;
      const online = this.onlineCount(room);
      const tooOld = now - room.createdAt > config.roomTtlMs;
      const abandoned = online === 0 && idle > config.emptyRoomTtlMs;
      const stale = idle > config.roomTtlMs;
      if (abandoned || tooOld || stale) {
        this.remove(room);
      }
    }
  }
}

export const roomStore = new RoomStore();
