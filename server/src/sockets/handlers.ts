/**
 * Socket handlers live in ./index.ts so the room broadcast helper can stay
 * private. This file re-exports the entry point for a stable module layout.
 */
export { registerSocketHandlers } from "./index";
