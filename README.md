<div align="center">
  <img src="assets/pixel-pop-arcade.svg" width="96" height="96" alt="Pixel Pop Arcade controller icon" />
  <h1>Pixel Pop Arcade</h1>
  <p><strong>Thirty colorful mini-games. One browser arcade.</strong></p>
  <p>
    <a href="https://python-10-in-1-game-collection.vercel.app/"><img alt="Play the live demo" src="https://img.shields.io/badge/Play-Live%20Demo-7c3aed?style=for-the-badge&logo=vercel&logoColor=white" /></a>
  </p>
  <p>
    <a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fananyajoshi-cseai%2FPython-10-in-1-Game-Collection"><img alt="Deploy with Vercel" src="https://vercel.com/button" /></a>
  </p>
  <p>
    <img alt="30 games" src="https://img.shields.io/badge/games-30-ec4899?style=for-the-badge&logo=applearcade&logoColor=white" />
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

Pixel Pop Arcade is the browser edition of my original Python 10-in-1 Game Collection. It keeps the command-line games in `games/` and `main.py`, and adds a full-stack arcade with **30 playable games**, guest progression, and a separate password-generator bonus tool.

## Games

**Original games:** Tic-Tac-Toe, Memory Match, Quick Math, Reaction Tap, Blackjack, Dice Rolling Simulator, Mad Libs, Magic 8-Ball, Pet Simulator, Quick Quiz, Number Guesser, Rock Paper Scissors, Word Scramble, Connect Four.

**New arcade games:** Snake, 2048, Falling Blocks, Flappy Pixel, Minesweeper, Sudoku, Wordle, Hangman, Brick Breaker, Pong, Maze Runner, Simon Says, Whack-a-Mole, Typing Speed Test, Sliding Puzzle, Asteroid Dash.

**Bonus tool:** Password Generator (not included in game scores or leaderboards).

Tic-Tac-Toe includes difficulty levels and a minimax opponent; Connect Four uses a depth-limited alpha-beta opponent. Sudoku boards are generated and checked with backtracking, Maze Runner displays BFS/DFS routes, and Sliding Puzzle offers an A* hint.

## Version 2 features

- Search, category filters, favorites, responsive game controls, and dark/light themes.
- Guest profiles with levels, XP, PopCoins, personal bests, recent rounds, and a 28-day activity calendar.
- Daily and weekly challenges, 40 achievements, and earnable cosmetic themes.
- Per-game leaderboards and current-month or all-time views.
- Original synthesized start tunes for every game, shared win/loss fanfares, and a sound toggle.
- Win confetti, softly falling arcade icons, and glowing interactive buttons; motion respects reduced-motion settings.
- Arcade Audio Studio with independent master, soundtrack, and effects volume controls plus continuous game-specific procedural music.
- Poppy, an optional rule-based arcade companion, and a shared game room with instructions, pause, restart, and fullscreen controls.
- Outcome screens with personal-best comparisons and server-awarded XP, PopCoins, achievements, and quest rewards.
- Server-created one-use sessions, score caps, bounded daily rewards, and profile-linked score history.

## Version 3 preview

V3 development starts with a personalized home hub, six themed worlds, a Pixel Passport progress view, and transparent game suggestions based on favorites, completed rounds, and category scores. The arcade currently has 30 games; the ten V3 games, accounts, cross-device sync, and online multiplayer are still in development and are not included yet.

Profiles use a random guest ID held in browser storage; there is no account authentication or recovery yet. Clearing browser storage can make a guest profile inaccessible. Session-bound score checks discourage accidental mismatches and duplicate submissions, but the server does not replay game inputs, so this is not cheat-proof competitive scoring.

## Stack

- **Frontend:** React, TypeScript, Vite
- **Backend:** FastAPI
- **Scores:** SQLite for local development; PostgreSQL through `DATABASE_URL` for durable hosted leaderboards
- **Hosting:** Vercel-ready, with the frontend and API served from one origin

## Deploy on Vercel

Use the **Deploy with Vercel** button above to import this public GitHub repository into your Vercel account. The root `vercel.json` groups the Vite frontend and FastAPI backend as Vercel Services in one project. Vercel routes `/api/*` to FastAPI and the remaining public paths to the frontend, so the browser can call the API on the same origin.

For durable profiles, rewards, and leaderboards, connect PostgreSQL to the Vercel project and set its connection string as `DATABASE_URL` for Production and Preview. The app also accepts `POSTGRES_URL`. Without either variable, Vercel uses temporary SQLite storage, which can reset when a serverless instance is replaced. Local development uses `api/arcade.db` by default.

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
| `GET` | `/api/games` | Read the 30-game catalog |
| `GET` | `/api/bonus-tools` | Read bonus tools that do not submit scores |
| `POST` | `/api/sessions` | Start a guest play session (`player_name`, `game_id`, optional `guest_id`) |
| `POST` | `/api/scores` | Complete a session and save a score (`session_id`, `player_name`, `game_id`, `score`) |
| `GET` | `/api/leaderboard?game_id=snake&season=current` | Read a game leaderboard for this month |
| `GET` | `/api/profiles/{guest_id}` | Read guest progression and activity |
| `GET` | `/api/profiles/{guest_id}/challenges` | Read daily and weekly challenges |
| `GET` | `/api/achievements` | Read the 40 achievement definitions |
| `GET` | `/api/shop` | Read available earnable cosmetics |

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

Run the frontend logic tests and production build with `cd frontend && npm ci && npm test && npm run build`. GitHub Actions runs the API checks, frontend tests, and frontend build on pull requests.

## Original CLI version

```bash
python main.py
```

This opens the original terminal menu with the ten Python games.
