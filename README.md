# TWOGETHER

**Different places. One playground.**

A private, login-free, real-time multiplayer arcade for two people. The site opens behind red velvet curtains, then reveals a pixel-art gaming room. One player creates a room, the other joins with a six-character code, and every move, answer, score and chat message syncs live through Socket.IO.

This is a working multiplayer application, not a mockup. Game rules run on the server; clients only send intents.

---

## 1. What is included

### Room system
- No accounts, email, passwords or downloads.
- Six-character codes from an unambiguous alphabet (no `0 O 1 I`).
- Exactly two seats per room; a third join is rejected.
- Nickname, avatar, avatar colour and profile emoji per player.
- Private room chat with timestamps, emoji reactions, typing indicator, clear-chat and automatic retention limits.
- Reconnection: the seat, game state, scores and chat are restored from the server after a refresh or a short disconnect.
- Idle rooms expire, empty rooms are cleaned up, and a player can leave and delete the room immediately.
- Three room themes (Midnight, Rosewood, Aurora) and a light/dark site theme.

### Games (28)
| Category | Games |
| --- | --- |
| Classic arcade | Tic-Tac-Toe, Connect Four, Rock Paper Scissors, Chess, Checkers, Battleship |
| Couple | How Well Do You Know Me?, Who Is More Likely To?, Guess My Answer, Couple Trivia, Finish My Sentence, Memory Challenge |
| Fun challenges | Truth or Dare, Never Have I Ever, Would You Rather?, Two Truths and a Lie, Draw and Guess, Emoji Story Challenge |
| Romantic | Love Language Quiz, First Impression Challenge, Memory Lane, Compliment Battle, Virtual Date Night |
| Spicy 18+ | Spicy Truth or Dare, Intimacy Questions, Flirty Would You Rather, Fantasy Conversation Cards, Dare Roulette |

**Dedicated server-side rule engines:** Tic-Tac-Toe, Connect Four, Rock Paper Scissors, Chess (chess.js), Checkers (jumps, kings, promotion), Battleship, Memory Challenge, Draw and Guess (shared canvas + guessing), Two Truths and a Lie.

**Shared card engine:** the remaining 19 games use a generic, server-scored card engine with per-game decks and five modes (choice, vote, text, turn, guess). Each of those games has its own questions, scoring rules and UI behaviour, and all of them run live between two players. They are not static cards.

### Extra features
- Daily Couple Question.
- Random Game button and Spin the Wheel.
- Custom question / dare creator saved in the browser and merged into your next card game.
- Live scoreboard and game statistics for the current room.
- Confetti, win sounds (WebAudio, no asset files), mute control and mobile vibration feedback.
- Fullscreen-friendly game boards and a collapsible mobile chat.
- 18+ area behind an age gate, plus server-enforced consent from **both** players before any adult game starts.
- Skip, stop and exit controls in every activity.

### Pages
Home, Create Room, Join Room, Room Lobby, Games Library, individual game screens, How It Works, About, Privacy Policy, Terms of Use and Custom Questions. The 18+ area is a filtered category with a gate, not a public page.

---

## 2. Tech stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide icons, React Router, socket.io-client.
- **Backend:** Node.js, Express 4, Socket.IO 4, TypeScript, chess.js.
- **State:** in-memory room store on the server (no database needed).
- **Storage:** browser `localStorage`/`sessionStorage` for profile, theme, mute, custom cards and the reconnect token.

No database is required. See §8 for how to scale beyond one server instance.

---

## 3. Project structure

```
.
├── client/
│   ├── src/
│   │   ├── components/      # layout, room, chat, profile, age gate, confetti...
│   │   ├── context/         # RoomContext: socket lifecycle, session restore, actions
│   │   ├── games/           # one component per engine + shared result panel
│   │   ├── lib/             # socket, catalog, session, sound, clipboard, theme
│   │   ├── pages/           # Home, Games, Room, legal pages, custom cards...
│   │   ├── App.tsx
│   │   └── index.css        # design tokens, dark/light themes, component classes
│   └── ...
├── server/
│   └── src/
│       ├── games/           # server-authoritative engines + decks + registry
│       ├── rooms/           # room store, code generation, per-player views
│       ├── sockets/         # Socket.IO handlers, membership and rate limits
│       ├── utils/           # validation + rate limiting
│       ├── config.ts
│       └── index.ts         # Express + HTTP + Socket.IO entry point
├── scripts/smoke.mjs        # two real clients, end-to-end multiplayer checks
├── .env.example
└── README.md
```

---

## 4. Local setup

Requirements: Node.js 20 or newer, npm 10 or newer.

```bash
npm install
cp .env.example .env        # optional; defaults work
npm run dev
```

- Frontend: <http://127.0.0.1:5173>
- Backend: <http://127.0.0.1:4000>
- Health check: <http://127.0.0.1:4000/api/health>

`npm run dev` starts both workspaces with `concurrently`. You can also run them separately:

```bash
npm run dev:server
npm run dev:client
```

Open two browser windows (or one normal and one private window), create a room in the first and join with the code from the second.

### Environment variables

Server (`.env`):

| Name | Default | Purpose |
| --- | --- | --- |
| `PORT` | `4000` | HTTP + Socket.IO port |
| `CLIENT_ORIGIN` | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated CORS allowlist |
| `ROOM_TTL_HOURS` | `6` | Maximum room age / idle lifetime |
| `EMPTY_ROOM_TTL_MINUTES` | `10` | Grace period after both players disconnect |
| `NODE_ENV` | `development` | `production` also serves the built client if present |

Client (`client/.env`):

| Name | Default | Purpose |
| --- | --- | --- |
| `VITE_SERVER_URL` | dev: `http://127.0.0.1:4000` | Deployed backend URL; same origin in production if empty |

Never commit real `.env` files. The example file contains no secrets.

---

## 5. Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Run server and client together |
| `npm run build` | Type-check and build server + client |
| `npm start` | Start the compiled server (`server/dist`) |
| `npm run typecheck -w server` | Server type check |
| `npm run typecheck -w client` | Client type check |
| `npm run smoke` | Run the two-client multiplayer test (server must be running) |

---

## 6. Testing

### Automated two-client smoke test

Start the server on port 4100 (or set `SERVER_URL`), then run the script:

```bash
PORT=4100 CLIENT_ORIGIN=http://localhost:5173 npx tsx server/src/index.ts
# in a second terminal
SERVER_URL=http://127.0.0.1:4100 npm run smoke
```

The script creates two real Socket.IO clients and checks **55 assertions**, including:

- room creation, code format, joining, room-full and unknown-code errors;
- chat sync with sender names;
- Tic-Tac-Toe: out-of-turn rejection, duplicate-move rejection, winner detection, scoreboard update, restart;
- Connect Four vertical win;
- Rock Paper Scissors: hidden picks, simultaneous reveal, scoring;
- Would You Rather: answers hidden until both submit, matching score, next round, skip card;
- Chess: legal moves, opponent-piece rejection, FEN sync;
- Battleship: fleet validation, both-fleet start, hit detection, turn retention;
- adult game blocked without both consent flags;
- partner offline broadcast, reconnect with session restore (game state preserved), and leave cleanup.

### Manual two-browser checklist

1. Create a room and check the six-character code appears.
2. Join from a second browser and confirm both avatars show as online.
3. Send chat messages both ways, use the typing indicator, clear the chat.
4. Play Tic-Tac-Toe, Connect Four, Rock Paper Scissors, Chess; try tapping out of turn.
5. Play a card game and confirm neither answer is visible before both are in.
6. Reload one browser and confirm the seat and game return.
7. Disconnect one browser for a moment and confirm the offline notice.
8. Leave the room and confirm the partner returns to the lobby.
9. Resize to mobile width and check the chat drawer and thumb-friendly controls.
10. Unlock the 18+ category and confirm both players must consent; check Skip works.

---

## 7. Security and privacy design

- **Server-authoritative games.** Every move, answer and turn is validated in `server/src/games/*`. Clients never send scores or outcomes.
- **Membership checks.** Every socket action verifies the socket is attached to a room and that it still owns its seat.
- **Unpredictable codes.** Six characters from a 32-symbol alphabet using `crypto.randomInt`, with collision checks. Alternative guesses are rate limited.
- **Rate limits.** Room creation, joins, reconnects, chat, reactions, game actions, restarts and theme changes each have separate limits.
- **Validation.** Event payloads are type-checked and length-limited; display strings are length-capped; only known avatars, colours, emojis and themes are accepted.
- **No public room state.** There is no public endpoint that lists or exposes room contents. Chat is broadcast only to the two seats.
- **Retention.** Rooms, chat, scores and game state live in server memory only. Empty rooms are swept every minute; the chat keeps the last 200 messages for the session and is deleted with the room.
- **Adult mode.** Opt-in only, gated in the UI, enforced server-side with a consent flag per player. Consent is a room-level flag, **not** identity verification. It can be withdrawn, which closes an active adult game. Answers are never persisted.
- **No accounts or tracking.** No email, phone, social login, advertising or cross-site analytics.
- **Transport.** Use HTTPS/WSS in production so the Socket.IO upgrade and session tokens are encrypted.

This is a lightweight consumer app, not a compliance product. If you operate it commercially, add your own age-assurance, moderation and legal review for your market.

---

## 8. Deployment

### Quick publish path

See **[DEPLOY.md](DEPLOY.md)** for the short version: push the repository to GitHub, then apply the included `render.yaml` Blueprint on Render. The free single service serves both the site and Socket.IO. `Dockerfile` covers container hosts.

### Backend on Render (or any Node host)

1. Push the repository to Git.
2. Create a **Web Service** on Render.
3. Root directory: `server` (or keep the repo root and use the commands below).
4. Build command: `npm install && npm run build -w server` (from the repo root), or `npm install && npm run build` inside `server`.
5. Start command: `npm start -w server` (repo root) or `npm start` inside `server`.
6. Environment:
   - `NODE_ENV=production`
   - `CLIENT_ORIGIN=https://your-frontend.vercel.app`
   - `PORT` is provided by Render; do not hardcode it.
7. Health check path: `/api/health`.

The server reads `PORT` from the environment and listens on all interfaces in production (development binds through the platform's proxy). Socket.IO uses WebSocket with polling fallback, so no extra proxy configuration is needed on Render.

### Frontend on Vercel

1. Import the repository in Vercel.
2. Root directory: `client`.
3. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
4. Environment variable: `VITE_SERVER_URL=https://your-backend.onrender.com`.
5. Deploy, then add the Vercel domain to the backend's `CLIENT_ORIGIN`.

### Single-service option

The server can serve the built client when `NODE_ENV=production` and `client/dist` exists. Build both (`npm run build`) and deploy the repo root to a Node host; the app is then available from one origin and `VITE_SERVER_URL` can stay empty.

### CORS checklist

- `CLIENT_ORIGIN` must exactly match the browser origin (`https://...`, no trailing slash).
- Use a comma-separated list for preview and production domains.
- Set `VITE_SERVER_URL` before building the client; Vite inlines it at build time.

---

## 9. Scaling notes

The room store is an in-memory module (`server/src/rooms/store.ts`) designed for a single instance. To run multiple instances:

1. Replace the store with Redis (rooms, seats, chat, game state) or a Postgres/Redis hybrid. Add a TTL for keys equal to `ROOM_TTL_HOURS`.
2. Add `@socket.io/redis-adapter` with a Redis pub/sub client so broadcasts reach every instance.
3. Keep rate limits in Redis so they are shared.
4. Sticky sessions are recommended for the polling fallback; WebSocket-only clients do not need them.

No database schema is required for the current design. If you add persistent profiles, a minimal schema would be `profiles(session_id uuid pk, nickname text, avatar text, color text, emoji text, created_at timestamptz)` with a short retention policy — but that is intentionally not part of the privacy-first default.

---

## 10. Known limitations

- Rooms are in memory, so a server restart or deploy ends all active rooms.
- Rooms live on one server instance; multi-instance deployment needs Redis (see §9).
- Chess uses FEN-based state, so threefold repetition through a re-created board is not tracked across reloads; checkmate, stalemate, insufficient material, check and legal moves are enforced.
- Draw and Guess has no server-enforced countdown; the timer on screen is informational, and the guesser can give up.
- Rock Paper Scissors defaults to best of three in the UI; the server also supports best of five via the `options.bestOf` start option.
- Light/dark theme applies to the site; room themes are cosmetic gradients inside the dark-styled room.

---

## 11. License

Private project for the owner. Add a license before publishing publicly.
