import type { Player, Room, Slot } from "../types";
import { getGame } from "../games/registry";

export function publicPlayer(player: Player | undefined) {
  if (!player) return null;
  return {
    slot: player.slot,
    nickname: player.nickname,
    avatar: player.avatar,
    color: player.color,
    emoji: player.emoji,
    connected: player.connected,
    adultConsent: player.adultConsent,
    isHost: player.slot === "A",
  };
}

export function buildRoomView(room: Room, slot: Slot) {
  let game = null;
  if (room.game) {
    const engine = getGame(room.game.id);
    if (engine) {
      game = {
        id: room.game.id,
        startedAt: room.game.startedAt,
        finished: room.game.finished,
        state: engine.view(room.game.state, slot),
      };
    }
  }

  return {
    code: room.code,
    theme: room.theme,
    you: slot,
    players: {
      A: publicPlayer(room.players.A),
      B: publicPlayer(room.players.B),
    },
    game,
    scoreboard: room.scoreboard,
    chat: room.chat,
    onlineCount: Object.values(room.players).filter((p) => p?.connected).length,
    createdAt: room.createdAt,
    lastActivity: room.lastActivity,
  };
}
