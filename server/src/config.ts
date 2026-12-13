import "dotenv/config";

const int = (value: string | undefined, fallback: number) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

export const config = {
  port: int(process.env.PORT, 4000),
  origins: (process.env.CLIENT_ORIGIN || "http://localhost:5173,http://127.0.0.1:5173")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  roomTtlMs: int(process.env.ROOM_TTL_HOURS, 6) * 60 * 60 * 1000,
  emptyRoomTtlMs: int(process.env.EMPTY_ROOM_TTL_MINUTES, 10) * 60 * 1000,
  isProd: process.env.NODE_ENV === "production",
};
