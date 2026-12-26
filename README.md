# RPS Arena — Itransition Task #4

A no-authentication Rock/Paper/Scissors game with configurable odd-sized move sets, drag-and-drop ordering, HMAC-SHA256 fairness verification, and a natural-language rules helper.

## Stack
- React + Vite
- Bootstrap 5 + custom CSS
- Node.js + Express
- `crypto` HMAC-SHA256
- `@dnd-kit` drag-and-drop

## Requirements
Node.js 18+ (Node 20+ recommended), npm.

## Run locally
Open a terminal in this folder:

```bash
npm install
npm --prefix server install
npm --prefix client install
npm run dev
```

Frontend: http://localhost:5173  
Backend health: http://localhost:5000/api/health

If your `server/package.json` is empty or corrupted, replace it with the included file. Do not run `npm init` inside an existing project.

## Game rules
For N moves (N must be odd), move at index i beats the previous `(N-1)/2` moves in circular order. Example for 5 moves: 0 beats 1 and 2; 1 beats 2 and 3; etc. A move ties itself.

## Fairness protocol
1. `POST /api/game/start` generates the computer move and a cryptographically random secret before the player chooses.
2. Server publishes `HMAC-SHA256(secret, roundId + ":" + computerMove)`.
3. Player selects a move and calls `POST /api/game/finish`.
4. Server reveals the move and secret. The browser independently recomputes the HMAC and checks it against the original commitment.

The server keeps unfinished rounds in memory, as requested (no database/state persistence). Restarting the server invalidates active rounds.

## Optional help bot
The helper uses local natural-language rule interpretation; it does not call an external LLM or require an API key. It answers move comparisons, what beats a move, and basic strategy questions.

## Deploy
### Render (single service)
This repository is configured for separate frontend and backend deployment, which is easiest to maintain.

**Backend Web Service**
- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Environment variable: `CLIENT_ORIGIN` = your deployed frontend URL (optional; comma-separated origins supported)

**Frontend Static Site**
- Root directory: `client`
- Build command: `npm install && npm run build`
- Publish directory: `dist`
- Environment variable: `VITE_API_URL` = your backend URL, e.g. `https://your-api.onrender.com`

For local development, Vite proxies `/api` to `http://localhost:5000`.

## GitHub
```bash
git init
git add .
git commit -m "Build configurable RPS game"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/task4-game.git
git push -u origin main
```

## Before submission
- Test 3, 5 and 7 move configurations.
- Test draw, win and loss.
- Verify the HMAC after each round.
- Test add, rename, delete and drag-and-drop in Settings.
- Record a silent demo showing the game, settings, and fairness verification.
