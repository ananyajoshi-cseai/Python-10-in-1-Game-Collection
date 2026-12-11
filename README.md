<div align="center">
  <img src="assets/pixel-pop-arcade.svg" width="104" height="104" alt="Pixel Pop Arcade controller icon" />
  <h1>🎮 Pixel Pop Arcade</h1>
  <p><strong>Play. Compete. Explore. Repeat.</strong></p>
  <p>40 games · 9 bonus tools · 6 worlds · 100 achievements · 3 online multiplayer games</p>
  <p>
    <a href="https://python-10-in-1-game-collection.vercel.app/"><img alt="Play Pixel Pop Arcade" src="https://img.shields.io/badge/🎮%20PLAY-Live%20Arcade-7c3aed?style=for-the-badge&logo=vercel&logoColor=white" /></a>
    <a href="https://github.com/ananyajoshi-cseai/Pixel-Pop-Arcade"><img alt="Star Pixel Pop Arcade" src="https://img.shields.io/badge/⭐%20STAR-Open%20Source-ec4899?style=for-the-badge&logo=github&logoColor=white" /></a>
  </p>
  <p>
    <a href="https://github.com/ananyajoshi-cseai/Pixel-Pop-Arcade/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/ananyajoshi-cseai/Pixel-Pop-Arcade?style=flat-square&logo=github&color=ffca3a" /></a>
    <a href="https://github.com/ananyajoshi-cseai/Pixel-Pop-Arcade/forks"><img alt="GitHub forks" src="https://img.shields.io/github/forks/ananyajoshi-cseai/Pixel-Pop-Arcade?style=flat-square&logo=github&color=8b5cf6" /></a>
    <a href="https://github.com/ananyajoshi-cseai/Pixel-Pop-Arcade/issues"><img alt="Open issues" src="https://img.shields.io/github/issues/ananyajoshi-cseai/Pixel-Pop-Arcade?style=flat-square&logo=github&color=ff6b9d" /></a>
    <a href="https://github.com/ananyajoshi-cseai/Pixel-Pop-Arcade/pulls"><img alt="Pull requests" src="https://img.shields.io/github/issues-pr/ananyajoshi-cseai/Pixel-Pop-Arcade?style=flat-square&logo=github&color=22c5d6" /></a>
    <a href="https://github.com/ananyajoshi-cseai/Pixel-Pop-Arcade/actions/workflows/ci.yml"><img alt="Arcade CI" src="https://github.com/ananyajoshi-cseai/Pixel-Pop-Arcade/actions/workflows/ci.yml/badge.svg" /></a>
    <a href="https://github.com/ananyajoshi-cseai/Pixel-Pop-Arcade/releases"><img alt="Latest GitHub release" src="https://img.shields.io/github/v/release/ananyajoshi-cseai/Pixel-Pop-Arcade?display_name=tag&style=flat-square&logo=github&color=7c3aed" /></a>
    <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/github/license/ananyajoshi-cseai/Pixel-Pop-Arcade?style=flat-square&color=32b67a" /></a>
    <img alt="V3.2 beta" src="https://img.shields.io/badge/version-3.2.0--beta.1-f472b6?style=flat-square&logo=semver" />
  </p>
  <p>
    <img alt="40 games" src="https://img.shields.io/badge/🎲%20Games-40-ec4899?style=for-the-badge" />
    <img alt="9 bonus tools" src="https://img.shields.io/badge/🧰%20Bonus%20Tools-9-22c5d6?style=for-the-badge" />
    <img alt="49 interactive experiences" src="https://img.shields.io/badge/✨%20Experiences-49-7c3aed?style=for-the-badge" />
    <img alt="6 worlds" src="https://img.shields.io/badge/🌍%20Worlds-6-8b5cf6?style=for-the-badge" />
    <img alt="100 achievements" src="https://img.shields.io/badge/🏆%20Achievements-100-f5b942?style=for-the-badge" />
    <img alt="3 online multiplayer games" src="https://img.shields.io/badge/👥%20Online%20Games-3-19b6c9?style=for-the-badge" />
  </p>
  <p><sub>Built with React, TypeScript, Vite, FastAPI, PostgreSQL, Supabase and Vercel ✨</sub></p>
</div>

> 🌈 **Welcome to the arcade!** Pixel Pop Arcade grew from a small Python terminal collection into a full-stack browser arcade. Play solo, build a profile, explore six themed worlds, or invite a friend to a private match.

## 📑 Contents

| # | Section | # | Section |
|---|---|---|---|
| 01 | [🌟 About](#about) | 17 | [🔄 App workflows](#app-workflows) |
| 02 | [📌 Project at a glance](#project-at-a-glance) | 18 | [🗄️ Data architecture](#data-architecture) |
| 03 | [🚀 Live demo](#live-demo) | 19 | [📂 Repository structure](#repository-structure) |
| 04 | [📸 Screenshots & gameplay](#screenshots--gameplay) | 20 | [🔌 API reference](#api-reference) |
| 05 | [✨ Features](#features) | 21 | [🔐 Security & accounts](#security--accounts) |
| 06 | [🌍 Six worlds](#six-worlds) | 22 | [⚙️ Local setup](#local-setup) |
| 07 | [🎮 Game library](#game-library) | 23 | [🔑 Environment setup](#environment-setup) |
| 08 | [🕹️ How to play](#how-to-play) | 24 | [☁️ Deploy on Vercel](#deploy-on-vercel) |
| 09 | [👾 Meet Poppy](#meet-poppy) | 25 | [🧪 Tests & quality](#tests--quality) |
| 10 | [🏆 Progression](#progression) | 26 | [📈 Project evolution](#project-evolution) |
| 11 | [🎵 Audio & motion](#audio--motion) | 27 | [🗺️ Roadmap](#roadmap) |
| 12 | [🧠 Algorithms](#algorithms) | 28 | [🤝 Contributing](#contributing) |
| 13 | [👥 Social & multiplayer](#social--multiplayer) | 29 | [👩‍💻 Developer](#developer) |
| 14 | [📊 Player analytics](#player-analytics) | 30 | [📜 License & credits](#license--credits) |
| 15 | [🧰 Technology stack](#technology-stack) | 31 | [💖 Support](#support) |
| 16 | [🏗️ System architecture](#system-architecture) |  |  |

## 🌟 About

Pixel Pop Arcade is a colorful browser arcade with **40 mini-games**, a guest-friendly progression system, and optional Supabase accounts for cross-device play and online rooms. It keeps the original Python command-line games in `games/` while adding a React frontend and a FastAPI backend.

The latest merged milestone is **V3.2 · Stability & Security**. The frontend is marked **3.2.0-beta.1** while account, multiplayer, security, and product QA continue. It is not a stable release.

## 📌 Project at a glance

| 🎲 Games | 🧰 Bonus tools | 🌍 Worlds | ✨ Experiences |
|:---:|:---:|:---:|:---:|
| **40** scored games | **9** browser utilities | **6** themed collections | **49** interactive activities |

**Pinned highlights:** guest play · game-specific music and shared outcome cues · adaptive recommendations · 28-day activity history · session-bound score checks · mobile-friendly controls.

## 🚀 Live demo

### [🎮 Play Pixel Pop Arcade](https://python-10-in-1-game-collection.vercel.app/)

The public demo is deployed on Vercel. Use **Explore** to browse the catalogue, or start from **Home** to see your worlds, progress, and recommendations. No account is required for local/guest play.

## 📸 Screenshots & gameplay

The repository currently contains the Pixel Pop Arcade logo but no saved product screenshots or gameplay recordings. The [live demo](https://python-10-in-1-game-collection.vercel.app/) is the source of truth for the current interface; screenshots can be added to `assets/readme/screenshots/` after capture and review.

<!-- Add only genuine captures of the current app here; do not use mockups as product screenshots. -->

## ✨ Features

- 🎮 **40 games** across arcade, puzzle, strategy, word, cozy, reflex, music, and card categories.
- 🌍 **Six worlds**, a personalized home hub, and a Pixel Passport that tracks discovered activities.
- 🧑‍🚀 **Guest profiles** with levels, XP, PopCoins, personal bests, favorites, recent games, and activity history.
- 🧭 **Daily and weekly challenges**, a cosmetic shop, and a 100-award achievement catalogue.
- 🎧 **Arcade Audio Studio** with per-game procedural music, shared win/loss cues, and separate music/effects settings.
- ✨ Win confetti, animated arcade ambience, glow-up controls, themes, and reduced-motion support.
- 👥 Optional account linking, player handles, friend requests, private profiles, challenges, rematches, and online rooms.
- 🔒 Session-bound score submissions, per-game score caps, server-awarded progression, and room-move validation.
- 🛡️ Account recovery, strict request schemas, and shared-database per-account/per-guest throttles for write routes.
- 🧰 **Pixel Pop Toolbox**: nine browser-based mini-utilities, separate from accounts, XP, scores, and leaderboards.

## 🌍 Six worlds

| World | Vibe | Game count |
|---|---|---:|
| 🕹️ **Arcade City** | Classic action and quick reflex runs | 9 |
| 🧩 **Puzzle Planet** | Sliding, word, maze, and logic puzzles | 11 |
| 🧠 **Brain Lab** | Memory, trivia, typing, and rhythm | 7 |
| 🌷 **Cozy Corner** | Creative play, pets, and chance | 4 |
| ⚔️ **Battle Arena** | Strategy, cards, and local board matches | 7 |
| 🚀 **Space Zone** | Neon space runs and alien waves | 2 |

Worlds are defined in [`frontend/src/games/worlds.ts`](frontend/src/games/worlds.ts); the six world assignments cover all 40 catalogue games.

## 🎮 Game library

All 40 catalogue entries and their short objectives are in the [complete game guide](docs/GAME_GUIDE.md). Use search and category filters in the arcade to find a favorite. Detailed instructions are available from each game’s **How to play** control.

<details>
<summary>🕹️ Arcade City · 9 games</summary>

Snake · Pong · Falling Blocks · Brick Breaker · Flappy Pixel · Whack-a-Mole · Reaction Tap · Bubble Shooter · Fruit Slice
</details>

<details>
<summary>🧩 Puzzle Planet · 11 games</summary>

2048 · Minesweeper · Sudoku · Sliding Puzzle · Maze Runner · Number Guesser · Word Scramble · Wordle · Hangman · Pixel Maze Chase · Nonogram
</details>

<details>
<summary>🧠 Brain Lab · 7 games</summary>

Memory Match · Quick Math · Quick Quiz · Typing Speed Test · Simon Says · Beat Rush · Solitaire
</details>

<details>
<summary>🌷 Cozy Corner · 4 games</summary>

Pet Simulator · Mad Libs · Magic 8-Ball · Dice Rolling Simulator
</details>

<details>
<summary>⚔️ Battle Arena · 7 games</summary>

Tic-Tac-Toe · Connect Four · Blackjack · Rock Paper Scissors · Chess · Checkers · Ludo
</details>

<details>
<summary>🚀 Space Zone · 2 games</summary>

Asteroid Dash · Space Invaders
</details>

### 🧰 Pixel Pop Toolbox

The arcade includes **nine bonus tools** alongside its 40 games. They do not create game sessions and never contribute to scores, XP, achievements, or leaderboards.

| Tool | What it does |
|---|---|
| 🔐 [Password Generator](https://python-10-in-1-game-collection.vercel.app/tools/password-generator) | Choose length and character sets, check estimated strength, and copy a cryptographically generated password. |
| 🎡 [Spin the Wheel](https://python-10-in-1-game-collection.vercel.app/tools/spin-wheel) | Add up to 12 choices and spin an animated decision wheel. |
| 🎨 [Color Palette](https://python-10-in-1-game-collection.vercel.app/tools/color-palette) | Generate and lock colors, copy HEX/RGB, preview gradients, and export JSON or CSS. |
| ⏳ [Focus Timer](https://python-10-in-1-game-collection.vercel.app/tools/focus-timer) | Run focus/break countdowns with preset or custom durations, ambient tones, and a stopwatch. |
| 🎲 [Random Picker](https://python-10-in-1-game-collection.vercel.app/tools/random-picker) | Pick names or numbers, flip a coin, shuffle a list, or split teams. |
| 🖌️ [Pixel Art Studio](https://python-10-in-1-game-collection.vercel.app/tools/pixel-art-studio) | Draw on an adjustable grid with color, eraser, undo/redo, and PNG export. |
| 🧮 [Smart Calculator](https://python-10-in-1-game-collection.vercel.app/tools/smart-calculator) | Calculate with scientific functions, review recent calculations, and convert lengths. |
| 📱 [QR Generator](https://python-10-in-1-game-collection.vercel.app/tools/qr-generator) | Create a QR code from text or a link, customize its colors, and download PNG or SVG. |
| 🎹 [Mini Music Studio](https://python-10-in-1-game-collection.vercel.app/tools/mini-music-studio) | Play synthesized notes and make a looping beat with tempo and a step sequencer. |

Tool cards use **Browser-based** labels instead of game player/time metadata. Utility actions run on-device; QR codes are generated with a frontend library, not a remote QR service.

## 🕹️ How to play

1. Open the [arcade](https://python-10-in-1-game-collection.vercel.app/) and choose **Explore** or a world on the home hub.
2. Select a game card and open **How to play** for the rules and game-specific controls.
3. Play with the on-screen buttons, mouse/touch, or keyboard as shown in that game. Controls vary by game and are responsive on smaller screens.
4. Finish the round to see the result, score, and any eligible progression rewards. Use **Restart** for another run.
5. Sign in from the account menu when Supabase is configured to link guest progress and use social features.

For a compact description of every game, see [`docs/GAME_GUIDE.md`](docs/GAME_GUIDE.md).

## 👾 Meet Poppy

Poppy is an optional, rule-based arcade companion. Poppy offers context-aware encouragement and points players to the in-game instructions; it is not a generative AI chatbot.

## 🏆 Progression

Finish rounds to build XP and PopCoins, level up, unlock achievements, complete daily/weekly quests, collect cosmetics, and improve personal bests. The home hub surfaces recent activity, category skill ratings, and recommendations based on favorites, play history, and category scores.

## 🎵 Audio & motion

Each game can use its own procedural soundtrack, with shared win and loss fanfares. The Arcade Audio Studio stores master, music, and effect preferences. Background animations and win confetti add movement; reduced-motion preferences are respected.

## 🧠 Algorithms

| Technique | Where it is used |
|---|---|
| Minimax | Tic-Tac-Toe opponent |
| Depth-limited alpha-beta pruning | Connect Four opponent |
| Backtracking | Sudoku generation/validation |
| Breadth-first search and depth-first search | Maze Runner route previews |
| A* search | Sliding Puzzle hint |
| Legal move validation (`chess.js`) | Chess gameplay |
| Score normalization | Category skill ratings |
| Rule-based recommendations | Suggested games from favorites and play history |
| Rule-based responses | Poppy companion |

These are implemented game/search rules and heuristics. The project does not claim a trained machine-learning model.

## 👥 Social & multiplayer

With Supabase configured, players can create accounts, link a guest profile, select a unique handle, adjust profile visibility, send friend requests, view accepted friends, and challenge a friend. Private, turn-based rooms are available for **Chess, Tic-Tac-Toe, and Connect Four**. The API checks membership, whose turn it is, move validity, and room version; Supabase Realtime delivers room updates to participants.

## 📊 Player analytics

Player progression includes per-game best scores and play counts, recent rounds, a 28-day activity calendar, category skill ratings, world discovery, award progress, and challenge status. Guest progress is associated with a browser profile; sign-in can link that profile for account access.

## 🧰 Technology stack

<p>
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=20232A" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-5.4-646CFF?style=flat-square&logo=vite&logoColor=white" />
  <img alt="Python" src="https://img.shields.io/badge/Python-3.10%2B-3776AB?style=flat-square&logo=python&logoColor=white" />
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-REST-009688?style=flat-square&logo=fastapi&logoColor=white" />
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-Database-4169E1?style=flat-square&logo=postgresql&logoColor=white" />
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Auth%20%2B%20Realtime-3FCF8E?style=flat-square&logo=supabase&logoColor=white" />
  <img alt="Vercel" src="https://img.shields.io/badge/Vercel-Hosting-000?style=flat-square&logo=vercel&logoColor=white" />
</p>

| Layer | Tools |
|---|---|
| Frontend | React 18, TypeScript, Vite, CSS, Web Audio API |
| API | Python, FastAPI, Pydantic |
| Arcade data | SQLite locally; PostgreSQL when `DATABASE_URL` or `POSTGRES_URL` is configured |
| Accounts and realtime rooms | Supabase Auth, Postgres, Row Level Security, Realtime |
| Hosting | Vercel Services for the frontend and API |
| Tests | pytest, Vitest, GitHub Actions |

## 🏗️ System architecture

```mermaid
flowchart LR
  player["Player browser"] --> ui["React + TypeScript + Vite"]
  ui -->|"/api/* same-origin"| api["FastAPI on Vercel"]
  api -->|"scores, profiles, progression"| arcadeDB[("Arcade PostgreSQL<br/>SQLite locally")]
  ui -->|"email auth"| auth["Supabase Auth"]
  api -->|"verified token + server key"| rooms[("Supabase Postgres<br/>profiles, friends, rooms")]
  ui -->|"private room updates"| rt["Supabase Realtime"]
  rt --> rooms
```

The Vercel routing and trust boundaries are described in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). The arcade scoring/progression database and Supabase room/account database have distinct roles.

## 🔄 App workflows

### Solo round and score

```mermaid
sequenceDiagram
  actor Player
  participant Web as React app
  participant API as FastAPI
  participant DB as Arcade database
  Player->>Web: Start a game
  Web->>API: Create one-use play session
  API->>DB: Store session and guest profile
  Web->>Web: Run game and calculate result
  Web->>API: Submit score with session ID
  API->>API: Check game, score cap, expiry, and reuse
  API->>DB: Save score and award progression
  API-->>Web: Updated profile and result
```

### Private multiplayer room

1. A signed-in player creates a room for Chess, Tic-Tac-Toe, or Connect Four.
2. A second signed-in player joins the private room.
3. The API checks membership, turn, legal move, and expected room version before writing.
4. Supabase Realtime sends the room update only to the assigned participants.

## 🗄️ Data architecture

The app uses two data stores with separate responsibilities:

| Store | Main records | Purpose |
|---|---|---|
| Arcade database (SQLite locally; Postgres when configured) | `scores`, `game_sessions`, `guest_profiles`, `account_profiles`, `player_game_stats`, `player_achievements`, `player_favorites`, `player_inventory`, `coin_transactions`, `challenge_completions` | Guest play sessions, score history, progression, and account-to-guest profile links |
| Supabase Postgres | `auth.users`, `arcade_profiles`, `arcade_friend_requests`, `multiplayer_rooms` | Sign-in identity, player handles/visibility, friendships, and private online room state |

```mermaid
erDiagram
  AUTH_USER ||--o| ARCADE_PROFILE : has
  AUTH_USER ||--o{ FRIEND_REQUEST : sends
  AUTH_USER ||--o{ FRIEND_REQUEST : receives
  AUTH_USER ||--o{ ROOM_AS_HOST : hosts
  AUTH_USER ||--o{ ROOM_AS_GUEST : joins
  GUEST_PROFILE ||--o{ SCORE : earns
  GUEST_PROFILE ||--o{ GAME_SESSION : starts
  GUEST_PROFILE ||--o{ GAME_STAT : tracks
  GUEST_PROFILE ||--o{ ACHIEVEMENT : unlocks
  GAME_SESSION ||--o| SCORE : validates
```

The ER view shows key ownership relationships, not every column. The exact room constraints and row-level security policies are in [`supabase/migrations/202612050001_v3_private_rooms.sql`](supabase/migrations/202612050001_v3_private_rooms.sql); arcade tables are created by the API in [`api/main.py`](api/main.py).

## 📂 Repository structure

```text
Pixel-Pop-Arcade/
├── .github/workflows/ci.yml       # API, frontend test, and build checks
├── assets/pixel-pop-arcade.svg    # Arcade brand mark
├── api/
│   ├── main.py                    # FastAPI routes, persistence, scores, accounts, rooms
│   ├── catalog.py                 # Server-side games and progression catalogues
│   ├── requirements*.txt          # API runtime and test dependencies
│   └── .env.example               # API environment variable template
├── docs/
│   ├── ARCHITECTURE.md            # Architecture and trust boundaries
│   └── GAME_GUIDE.md              # Game objectives and in-app control pointers
├── frontend/src/
│   ├── App.tsx                    # App shell, navigation, profiles, progression
│   ├── HomeHub.tsx                # V3 home, worlds, passport, recommendations
│   ├── GameRoom.tsx               # Play view, instructions, pause/restart/fullscreen
│   ├── AccountMenu.tsx            # Supabase sign-in and guest linking
│   ├── SocialHub.tsx              # Profiles, friends, challenges
│   ├── PoppyCompanion.tsx         # Rule-based player helper
│   ├── api.ts / supabase.ts       # API client and Supabase browser client
│   ├── audio.ts / styles.css      # Audio engine and visual styles
│   ├── games/                     # Catalogue, game components, rules, worlds
│   └── tools/                     # Nine-tool catalogue, cards, and browser-local tool studio
├── games/                         # Original Python CLI mini-games
├── supabase/migrations/           # Supabase schema, RLS, realtime publication
├── tests/                         # API and Supabase-policy contract tests
├── main.py                        # Original Python CLI entry point
├── vercel.json                    # Frontend/API services and routing
├── CHANGELOG.md
├── LICENSE
└── README.md
```

## 🔌 API reference

The API is mounted at `/api`. The full interactive OpenAPI page is available at `/docs` when running the API locally.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Health and storage status |
| `GET` | `/api/games` | Current 40-game catalogue |
| `GET` | `/api/bonus-tools` | Metadata for nine non-scored utility cards; tool operations run in the browser |
| `POST` | `/api/sessions` | Create a one-use play session |
| `POST` | `/api/scores` | Validate and submit a session score |
| `GET` | `/api/leaderboard` | Read leaderboard entries |
| `GET` | `/api/profiles/{guest_id}` | Read guest progression/profile |
| `PATCH` | `/api/profiles/{guest_id}` | Update profile settings |
| `GET` | `/api/profiles/{guest_id}/challenges` | Read daily and weekly challenges |
| `GET` | `/api/achievements` | Read the 100-achievement catalogue |
| `GET` | `/api/shop` | Read cosmetics |
| `GET` / `POST` / `DELETE` | `/api/account/me` and `/api/account/link` | Read, link, or delete the signed-in player’s linked arcade account |
| `GET` / `PUT` | `/api/social/profile` | Read or update handle and visibility |
| `GET` / `POST` / `DELETE` | `/api/social/friends` and `/api/social/friend-requests` | Friend list and requests |
| `POST` | `/api/rooms` and `/api/rooms/{room_id}/moves` | Create rooms and submit validated turns |
| `GET` / `POST` | `/api/rooms/{room_id}` and `/api/rooms/{room_id}/join` | Read and join an authorized room |

## 🔐 Security & accounts

- Supabase’s **publishable key** is used in the browser; it is not a service credential.
- `SUPABASE_SECRET_KEY` is server-only and must never use a `VITE_` prefix or be committed. New `sb_secret_` keys are sent only in the `apikey` header, not as a Bearer token.
- FastAPI verifies Supabase access tokens for account, social, and room endpoints.
- Supabase Row Level Security restricts room reads and realtime room events to room participants; the API is the trusted writer.
- Password recovery uses Supabase email links and updates the password through the authenticated Supabase client. Configure the production redirect URL in Supabase Auth.
- Write throttles use signed-in account or guest-profile identifiers plus a shared, HMAC-keyed network counter. On Vercel, the network counter uses Vercel's `x-vercel-forwarded-for` client IP header; outside Vercel it uses the direct ASGI peer address. These limits reduce repeated writes and guest-ID rotation, but do not replace edge-level abuse controls or DDoS protection.
- Score submissions are linked to server-created, one-use sessions and checked against game-specific score limits and expiry. Solo game inputs are not replay-validated by the backend.
- Guest play is available without Supabase. Guest progress remains tied to that browser until linked to an account.

## ⚙️ Local setup

Prerequisites: **Python 3.10+** and **Node.js 20+**.

### 1. Run the API

From the repository root:

```bash
cd api
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API: `http://127.0.0.1:8000` · OpenAPI docs: `http://127.0.0.1:8000/docs`.

### 2. Run the frontend

In another terminal, from the repository root:

```bash
cd frontend
npm ci
npm run dev
```

Open the Vite URL shown in the terminal (usually `http://localhost:5173`). The frontend uses the local API by default; see `frontend/.env.example` to point it elsewhere.

### 3. Optional Supabase setup

Create a Supabase project, enable email/password auth, set the environment variables below, and run `supabase/migrations/202612050001_v3_private_rooms.sql` in the project SQL editor. Add the local and deployed callback URLs to the Supabase Auth redirect allow-list. Without Supabase credentials, guest play remains available and account/social/online-room features stay unavailable.

## 🔑 Environment setup

| Variable | Used by | Notes |
|---|---|---|
| `VITE_API_URL` | Frontend | Optional API origin; normally same-origin in production |
| `VITE_SUPABASE_URL` | Frontend | Public project URL |
| `VITE_SUPABASE_ANON_KEY` | Frontend | Public publishable key (legacy anon key also works while enabled) |
| `DATABASE_URL` or `POSTGRES_URL` | API | PostgreSQL connection string; without it local development uses SQLite |
| `SUPABASE_URL` | API | Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | API | Public key used with user access tokens for auth verification |
| `SUPABASE_SECRET_KEY` | API only | Private `sb_secret_` key for trusted room/account operations |
| `CORS_ORIGINS` | API | Comma-separated frontend origins allowed in local development |
| `DATABASE_PATH` | API | Optional SQLite file path; defaults beside `api/main.py` |

Start from the checked-in root, API, and frontend `.env.example` files. Never commit real secrets.

## ☁️ Deploy on Vercel

1. Import [`ananyajoshi-cseai/Pixel-Pop-Arcade`](https://github.com/ananyajoshi-cseai/Pixel-Pop-Arcade) into Vercel.
2. Keep the repository-root `vercel.json` configuration. It declares a Vite frontend service and a FastAPI service, then routes `/api/*` to the API and other paths to the frontend.
3. Configure durable PostgreSQL with `DATABASE_URL` (or `POSTGRES_URL`) and add the Supabase variables for account/social/room features.
4. Add Production and Preview app URLs to Supabase Auth’s allowed redirect URLs.
5. Deploy and verify `/api/health` plus the game catalogue in the browser.

The current public deployment is linked above. A repository rename does not change that existing Vercel URL.

## 🧪 Tests & quality

The repository includes pytest API checks, static Supabase-policy contract checks, Vitest game-logic tests, a frontend TypeScript/Vite production build, and the GitHub Actions workflow at `.github/workflows/ci.yml`.

```bash
# API tests (activate the API virtual environment first)
python -m pip install -r api/requirements-dev.txt
python -m pytest -q

# Frontend tests and production build
cd frontend
npm ci
npm test
npm run build
```

CI runs these API checks, frontend tests, and the production build for pull requests and pushes to `main`. The static RLS checks inspect the migration source; they do not replace testing policies against a configured Supabase project. See [`docs/QA_STATUS.md`](docs/QA_STATUS.md) for hosted checks still pending.

## 📈 Project evolution

| Stage | Milestone |
|---|---|
| **V0 · Python collection** | Ten terminal games and utilities, launched from a menu |
| **V1 · Browser arcade** | React + FastAPI app, public deployment, 15-game catalogue |
| **V2 · Progression** | Expanded catalogue, guest sessions, scores, rewards, quests, audio, and visual effects |
| **V3 · Arcade worlds** | 40 games, six worlds, Supabase accounts/social features, and three private multiplayer games |
| **V3.1 · Toolbox Update** | Nine browser-local utilities alongside the 40-game arcade, with shareable `/tools/` routes |
| **V3.2 · Stability & Security (beta)** | Account recovery, strict API payloads, shared per-account/profile/network throttles, and regression coverage; hosted QA remains in progress |

The frontend package metadata is `3.2.0-beta.1`. The GitHub release badge reflects the latest published tag; the beta version does not mean a stable V3.2 release has shipped.

## 🗺️ Roadmap

- **V3.2:** complete security, account-sync, score-integrity, and multiplayer verification before a stable tag.
- **V3.3:** measured performance review, stronger monitoring, and broader automated coverage.
- **V3.4 · Pocket Arcade:** installable PWA, selected offline play, mobile polish, and user testing.
- **V3.5 · Stable Edition:** final QA report, real screenshots and gameplay clips, synchronized docs, and a tagged stable release.
- **V4 (later):** tournaments, seasonal events, richer customization, and global matchmaking after the arcade stabilizes.

Roadmap items are goals, not shipped features. No release dates are promised here.

## 🤝 Contributing

Issues and pull requests are welcome. For a focused change, open an issue first, branch from `main`, describe the user-visible impact, and include relevant tests when changing behavior. Keep secrets out of commits and preserve reduced-motion and keyboard-accessibility support.

## 👩‍💻 Developer

**Ananya Joshi** · Creator and developer of Pixel Pop Arcade · B.Tech CSE-AI, IGDTUW

[GitHub profile](https://github.com/ananyajoshi-cseai) · [Portfolio](https://portfolio-ananya-joshi.vercel.app/)

## 📜 License & credits

Released under the [MIT License](LICENSE). Game logic, interface, and procedural audio are part of this repository. Technology logos and badges are provided by their respective projects and Shields.io.

## 💖 Support

If you enjoyed a round, ⭐ star the repository, 🍴 fork it, or open an issue with an idea or bug report. Thanks for playing! ✦ ♡ ★ ♡ ✦

<div align="center"><sub>Made with 💜, Python, TypeScript, and a little pixel magic.</sub></div>
