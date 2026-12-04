# Pixel Pop Arcade

A colorful browser arcade built as the next version of the original Python 10-in-1 Game Collection. The command-line games in `games/` and `main.py` are still included. The browser edition now brings those ten games into a full-stack arcade and adds five more, for **15 playable games**.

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

The arcade uses a React + TypeScript frontend, a FastAPI REST API, and SQLite for local score storage. The hosted demo runs its API and persistent score table on the same origin. Nicknames stay in the browser; no account is required. Scores are client-submitted and aren’t verified against an authenticated player.

**Live demo:** [Pixel Pop Arcade](https://pixel-pop-arcade.jocundtulip1024.chatgpt.site/) (ChatGPT sign-in required).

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
| `GET` | `/api/health` | Check whether the API is running |
| `GET` | `/api/games` | Read the 15-game catalog |
| `GET` | `/api/leaderboard?limit=25` | Read the overall high scores |
| `GET` | `/api/leaderboard?game_id=memory-match` | Read scores for one game |
| `POST` | `/api/scores` | Save a score (`player_name`, `game_id`, `score`) |

## Original CLI version

```bash
python main.py
```

This opens the original terminal menu with the ten Python games.
