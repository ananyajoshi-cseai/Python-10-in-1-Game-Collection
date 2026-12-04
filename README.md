# Pixel Pop Arcade

A colorful, full-stack next step for the original Python 10-in-1 game collection. The original command-line games stay in `games/` and can still be launched with `python main.py`. The new browser arcade adds four games, a REST API, and a persistent local leaderboard.

## What’s in V1

- **Tic-Tac-Toe** — play X against a lightweight computer opponent.
- **Memory Match** — flip cards and find eight pairs.
- **Quick Math** — solve ten arithmetic questions against a 30-second clock.
- **Reaction Tap** — measure your response time.
- **Guest profiles** — choose a nickname stored in your browser.
- **Scores and leaderboard** — FastAPI endpoints store scores in SQLite; the overall leaderboard is shared by all four games.
- Responsive React + TypeScript frontend with a bright, arcade-style interface.

There is no account system in this first version. Scores are submitted by the browser and are not verified against an authenticated player.

## Run locally

You’ll need Python 3.10+ and Node.js 20+.

### 1. Start the API

In a terminal from the repository root:

```bash
cd api
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS / Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The API is available at `http://127.0.0.1:8000`. Its interactive docs are at `http://127.0.0.1:8000/docs`. SQLite creates `api/arcade.db` automatically the first time the app starts.

### 2. Start the web app

In a second terminal from the repository root:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL printed in the terminal (usually `http://localhost:5173`). The frontend defaults to the local API URL above. To point it elsewhere, copy `frontend/.env.example` to `frontend/.env` and change `VITE_API_URL`.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Check that the API is running |
| `GET` | `/api/games` | Read the game catalog |
| `GET` | `/api/leaderboard?limit=25` | Read the overall top scores |
| `GET` | `/api/leaderboard?game_id=memory-match` | Read scores for one game |
| `POST` | `/api/scores` | Save a score (`player_name`, `game_id`, `score`) |

## Deploy after review

The API and frontend are separate services. For a first hosted setup, deploy the `api/` folder as a Python web service with start command `uvicorn main:app --host 0.0.0.0 --port $PORT`. Set `CORS_ORIGINS` to the deployed frontend origin and set `DATABASE_PATH` to a writable persistent disk location so scores survive service restarts. Deploy `frontend/` as a static Vite site with build command `npm run build`, output directory `dist`, and `VITE_API_URL` set to the API's public URL. Keep secrets and local database files out of Git.

No production deployment is included in this pull request. Review and merge first, then configure hosting and verify persistence and CORS in the target providers.

## Original CLI collection

```bash
python main.py
```

The ten original Python games remain available from the terminal menu.
