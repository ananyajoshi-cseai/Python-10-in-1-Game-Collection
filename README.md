<div align="center">
  <img src="assets/pixel-pop-arcade.svg" width="96" height="96" alt="Pixel Pop Arcade controller icon" />
  <h1>Pixel Pop Arcade</h1>
  <p><strong>Fifteen colorful mini-games. One browser arcade.</strong></p>
  <p>
    <a href="https://python-10-in-1-game-collection.vercel.app/"><img alt="Play the live demo" src="https://img.shields.io/badge/Play-Live%20Demo-7c3aed?style=for-the-badge&logo=vercel&logoColor=white" /></a>
  </p>
  <p>
    <a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fananyajoshi-cseai%2FPython-10-in-1-Game-Collection"><img alt="Deploy with Vercel" src="https://vercel.com/button" /></a>
  </p>
  <p>
    <img alt="15 games" src="https://img.shields.io/badge/games-15-ec4899?style=for-the-badge&logo=applearcade&logoColor=white" />
    <img alt="React and TypeScript" src="https://img.shields.io/badge/React-TypeScript-3178c6?style=for-the-badge&logo=react&logoColor=white" />
    <img alt="FastAPI" src="https://img.shields.io/badge/API-FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" />
  </p>
  <p>
    <a href="https://github.com/ananyajoshi-cseai/Python-10-in-1-Game-Collection/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/ananyajoshi-cseai/Python-10-in-1-Game-Collection?style=flat-square&logo=github" /></a>
    <a href="https://github.com/ananyajoshi-cseai/Python-10-in-1-Game-Collection/issues"><img alt="GitHub issues" src="https://img.shields.io/github/issues/ananyajoshi-cseai/Python-10-in-1-Game-Collection?style=flat-square&logo=github" /></a>
    <a href="https://github.com/ananyajoshi-cseai/Python-10-in-1-Game-Collection/actions/workflows/ci.yml"><img alt="Arcade CI" src="https://github.com/ananyajoshi-cseai/Python-10-in-1-Game-Collection/actions/workflows/ci.yml/badge.svg" /></a>
    <a href="LICENSE"><img alt="License" src="https://img.shields.io/github/license/ananyajoshi-cseai/Python-10-in-1-Game-Collection?style=flat-square" /></a>
  </p>
</div>

Pixel Pop Arcade is the browser edition of my original Python 10-in-1 Game Collection. It keeps the command-line games in `games/` and `main.py`, and adds a colorful full-stack arcade with **15 playable games**.

## Games

1. Tic-Tac-Toe
2. Memory Match
3. Quick Math
4. Reaction Tap
5. Blackjack
6. Dice Rolling Simulator
7. Mad Libs
8. Magic 8-Ball
9. Password Generator
10. Pet Simulator
11. Quick Quiz
12. Number Guesser
13. Rock Paper Scissors
14. Word Scramble
15. Connect Four

## Stack

- **Frontend:** React, TypeScript, Vite
- **Backend:** FastAPI
- **Scores:** SQLite for local development; PostgreSQL through `DATABASE_URL` for durable hosted leaderboards
- **Hosting:** Vercel-ready, with the frontend and API served from one origin

Nicknames stay in the browser and no account is required. Each game now starts a one-use server-side play session; the API checks that the score matches the session's player and game, enforces per-game score bounds, and rejects duplicate submissions. This is a useful integrity layer for guest play, but it does not replay or independently verify every move. Account-backed profiles and deeper validation are part of the V2 roadmap.

## Deploy on Vercel

Use the **Deploy with Vercel** button above to import this public GitHub repository into your Vercel account. The root `vercel.json` groups the Vite frontend and FastAPI backend as Vercel Services in one project. Vercel routes `/api/*` to FastAPI and the remaining public paths to the frontend, so the browser can call the API on the same origin.

For a durable leaderboard, connect a PostgreSQL database to the Vercel project and set its connection string as the `DATABASE_URL` environment variable for Production and Preview. The app also accepts `POSTGRES_URL`. Without either variable, Vercel uses temporary SQLite storage, which can reset when a serverless instance is replaced. Local development uses `api/arcade.db` by default.

## Run locally

You’ll need Python 3.10+ and Node.js 20+.

### 1. Start the API

From the repository root, in one terminal:

```bash
cd api
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS / Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The API runs at `http://127.0.0.1:8000`; interactive docs are at `http://127.0.0.1:8000/docs`. SQLite creates `api/arcade.db` automatically.

### 2. Start the web app

In a second terminal from the repository root:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL printed in the terminal (usually `http://localhost:5173`). Development builds use the local API by default. Set `VITE_API_URL` only when pointing the frontend to a different API origin.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Check whether the API is running and which storage backend it uses |
| `GET` | `/api/games` | Read the 15-game catalog |
| `POST` | `/api/sessions` | Start a play session (`player_name`, `game_id`) |
| `GET` | `/api/leaderboard?limit=25` | Read the overall high scores |
| `GET` | `/api/leaderboard?game_id=memory-match` | Read scores for one game |
| `POST` | `/api/scores` | Complete a session and save a score (`session_id`, `player_name`, `game_id`, `score`) |

## Development checks

Run the API checks from the repository root after creating and activating the API virtual environment:

```bash
cd api
python -m venv .venv
# Windows PowerShell: .venv\\Scripts\\Activate.ps1
# macOS / Linux: source .venv/bin/activate
python -m pip install -r requirements-dev.txt
cd ..
python -m pytest -q
```

Build the frontend with `cd frontend && npm ci && npm run build`. GitHub Actions runs both checks on pull requests.

## Original CLI version

```bash
python main.py
```

This opens the original terminal menu with the ten Python games.
