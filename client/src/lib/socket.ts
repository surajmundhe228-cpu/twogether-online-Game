import { io, type Socket } from "socket.io-client";
import type { Ack } from "../types";

const url =
  (import.meta.env.VITE_SERVER_URL as string | undefined) ||
  (import.meta.env.DEV ? "http://127.0.0.1:4000" : window.location.origin);

export const socket: Socket = io(url, {
  autoConnect: true,
  transports: ["websocket", "polling"],
  reconnection: true,
  reconnectionDelay: 600,
  reconnectionDelayMax: 4000,
  timeout: 10_000,
});

export function emitAck(event: string, payload: unknown = {}, timeout = 9000): Promise<Ack> {
  return new Promise((resolve) => {
    let settled = false;
    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      resolve({ ok: false, error: "The server did not answer. Check your connection.", code: "TIMEOUT" });
    }, timeout);

    socket.emit(event, payload, (response: Ack) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve(response ?? { ok: false, error: "Empty answer from the server.", code: "EMPTY" });
    });
  });
}
