# Publish CUBLE GAME on Render

The app runs as **one Node service**. Express serves the built React app and Socket.IO handles the real-time rooms. `render.yaml` is ready, so Render can create everything from the repository.

You need two free accounts: GitHub (to hold the code) and Render (to run it). I cannot sign in for you.

---

## Step 1 — Put the code in a GitHub repository

### Option A: GitHub website (no git commands)

1. Open <https://github.com/new>.
2. Repository name: `cuble-game`. Choose **Private**. Do not add a README.
3. On the new empty repository page, choose **uploading an existing file**.
4. Drag the whole project folder into the page, **except** `node_modules`, `client/dist` and `server/dist` (they are ignored by git anyway, but the upload page does not read `.gitignore`).
5. Commit the files.

The upload must keep the folder structure: `client/`, `server/`, `package.json`, `render.yaml`, `Dockerfile`.

### Option B: Git in a terminal

```bash
cd "C:\Users\Suraj\.config\freebuff-desktop\local-projects\06817863-33c7-4390-93d5-0ea5ce336762"
git init
git add .
git -c user.name="Your Name" -c user.email="you@example.com" commit -m "CUBLE GAME"
git branch -M main
git remote add origin https://github.com/YOUR_NAME/cuble-game.git
git push -u origin main
```

Create the empty private repository on GitHub first. If you install the GitHub CLI (`gh`) and run `gh auth login`, `bash scripts/publish-render.sh` does the commit, repository creation and push for you.

---

## Step 2 — Create the Render service

### Blueprint (fastest)

1. Sign in at <https://render.com> with GitHub.
2. Open **New → Blueprint**.
3. Connect the `cuble-game` repository.
4. Render reads `render.yaml` and shows one free web service named `cuble-game`.
5. Click **Apply** / **Create**.

### Manual web service

If you prefer to fill the form:

| Field | Value |
| --- | --- |
| Language | Node |
| Build command | `npm ci --include=dev && npm run build` |
| Start command | `npm start` |
| Health check path | `/api/health` |
| Plan | Free |

Add environment variables:

- `NODE_ENV=production`
- `CLIENT_ORIGIN=*` (the same service serves the site, so this only keeps Socket.IO origin checks permissive)
- Optional: `ROOM_TTL_HOURS=6`, `EMPTY_ROOM_TTL_MINUTES=10`

The build compiles the server TypeScript and the Vite client. The server then serves `client/dist` in production.

---

## Step 3 — Open the URL

Render gives you a URL like `https://cuble-game-xxxx.onrender.com`. That is the game, frontend and backend together.

- Health check: `/api/health`
- Share the normal URL. Room codes are created inside the app.

Free Render services sleep after inactivity. The first request after a pause can take 30–60 seconds. After that, the site is fast.

---

## What is already configured

| File | Purpose |
| --- | --- |
| `render.yaml` | Blueprint: free Node web service, build/start commands, health check, env |
| `Dockerfile` | Same app for any container host (Fly.io, Railway, a VPS) |
| `.node-version` | Node 22 for Render |
| `.dockerignore` / `.gitignore` | Keeps builds and secrets out of the image/repository |
| `.env.example` | All supported server and client settings |

## Important limits

- Rooms, chat and game state live in **server memory**. A deploy, restart or free-plan wake-up clears active rooms. Players must create a new room.
- One server instance is enough for this design. Multiple instances need Redis (see README §9).
- Keep `CLIENT_ORIGIN=*` only for this single-origin setup. If you split the frontend to another domain, set `CLIENT_ORIGIN` to that exact origin and set `VITE_SERVER_URL` before building the client.
- The free plan is fine for personal use, not for a public product with many rooms.

## Test after deploy

1. Open the URL and create a room on one device.
2. Join from a second device or private window.
3. Play Tic-Tac-Toe, send chat, reload one window and check the seat is restored.
4. Check the browser console for connection errors.
5. Run the two-client test against the public URL:

```bash
SERVER_URL=https://your-service.onrender.com npm run smoke
```
