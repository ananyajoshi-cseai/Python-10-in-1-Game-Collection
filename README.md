<div align="center">
  <img src="assets/pixel-pop-arcade.svg" width="96" height="96" alt="Pixel Pop Arcade controller icon" />
  <h1>Pixel Pop Arcade</h1>
  <p><strong>Forty colorful mini-games. Six worlds. One browser arcade.</strong></p>
  <p>
    <a href="https://python-10-in-1-game-collection.vercel.app/"><img alt="Play the live demo" src="https://img.shields.io/badge/Play-Live%20Demo-7c3aed?style=for-the-badge&logo=vercel&logoColor=white" /></a>
  </p>
  <p>
    <a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fananyajoshi-cseai%2FPython-10-in-1-Game-Collection"><img alt="Deploy with Vercel" src="https://vercel.com/button" /></a>
  </p>
  <p>
    <img alt="40 games" src="https://img.shields.io/badge/games-40-ec4899?style=for-the-badge&logo=applearcade&logoColor=white" />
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

Pixel Pop Arcade is the browser edition of my original Python 10-in-1 Game Collection. It keeps the command-line games in `games/` and `main.py`, and adds a full-stack arcade with **40 playable games**, guest progression, and a separate password-generator bonus tool.

## Games

**Original games:** Tic-Tac-Toe, Memory Match, Quick Math, Reaction Tap, Blackjack, Dice Rolling Simulator, Mad Libs, Magic 8-Ball, Pet Simulator, Quick Quiz, Number Guesser, Rock Paper Scissors, Word Scramble, Connect Four.

**New arcade games:** Snake, 2048, Falling Blocks, Flappy Pixel, Minesweeper, Sudoku, Wordle, Hangman, Brick Breaker, Pong, Maze Runner, Simon Says, Whack-a-Mole, Typing Speed Test, Sliding Puzzle, Asteroid Dash, Chess, Checkers, Space Invaders, Pixel Maze Chase, Bubble Shooter, Fruit Slice, Ludo, Solitaire, Nonogram, Beat Rush.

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

## Version 3 features

- Six themed worlds, a personalized home hub, Pixel Passport progress, transparent game recommendations, and category skill ratings based on normalized arcade scores.
- Forty games, including Chess, Checkers, Space Invaders, Pixel Maze Chase, Bubble Shooter, Fruit Slice, Ludo, Solitaire, Nonogram, and Beat Rush. Chess moves are checked with `chess.js`; Tic-Tac-Toe adapts its opponent one difficulty step after wins and losses.
- Supabase email/password accounts with guest-profile linking and cross-device profile lookup. Guest play remains available without Supabase.
- Unique player handles, private profiles, friend requests, accepted-friend profile cards, direct game challenges, and rematch rooms.
- Private Chess, Tic-Tac-Toe, and Connect Four rooms. Room membership and moves are checked by the API, and room state is delivered with Supabase Realtime.
- A 100-achievement catalog with per-game and world mastery awards.

### Configure V3 accounts and online rooms

Create a Supabase project, then set these Vercel environment variables for the API and frontend: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`. The service-role key is server-only; never add it to a `VITE_` variable or commit it. Add the production and preview URLs to Supabase Auth's allowed redirect URLs and enable email/password sign-in. Run `supabase/migrations/202612050001_v3_private_rooms.sql` in the Supabase SQL editor. The API creates its account-to-guest mapping table during startup.

Without those Supabase settings, the V3 hub and all 40 solo/local games work, while accounts and private online rooms stay unavailable. Guest profiles remain browser-local until linked to an account. Score submissions are session-bound and capped, but the backend does not replay solo-game inputs.

## Stack

- **Frontend:** React, TypeScript, Vite
- **Backend:** FastAPI
- **Scores:** SQLite locally; PostgreSQL through `DATABASE_URL` in production; Supabase Auth and Realtime for accounts and private rooms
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
