# Pixel Pop Arcade · V3 architecture

## System overview

```mermaid
flowchart LR
  player["Player browser"] --> ui["React + TypeScript + Vite"]
  ui -->|"same-origin /api/*"| api["FastAPI on Vercel"]
  api -->|"sessions, scores, profiles, rewards"| arcade[("Arcade database\nPostgres in production / SQLite locally")]
  ui -->|"email/password sign-in"| auth["Supabase Auth"]
  api -->|"verifies access token"| auth
  api -->|"service-role operations"| social[("Supabase Postgres\nhandles, requests, rooms")]
  ui -->|"participant-only room events"| realtime["Supabase Realtime"]
  realtime --> social
```

Vercel serves the frontend and API from one project. `vercel.json` routes `/api/*` to the FastAPI service and sends other paths to the Vite frontend. The arcade database and Supabase project are separate: the arcade database stores game progression and scores, while Supabase provides identities, social records, private multiplayer rooms, and realtime delivery.

## Main workflows

### Solo play and score submission

```mermaid
sequenceDiagram
  actor Player
  participant Web as React app
  participant API as FastAPI
  participant DB as Arcade database
  Player->>Web: Start a game
  Web->>API: Create play session
  API->>DB: Store one-use session
  Web->>Web: Play and determine result
  Web->>API: Submit score with session ID
  API->>API: Validate session, expiry, game, and score cap
  API->>DB: Save score and award progression
  API-->>Web: Updated profile/result
```

The API prevents a session from being submitted twice, rejects expired sessions and scores above the per-game cap, and awards progression through server-side logic. It does not replay or independently verify all solo-game inputs.

### Guest profile linking

```mermaid
flowchart TD
  guest["Guest plays in browser"] --> profile["Guest profile and progress"]
  profile -->|"sign in and link"| token["Supabase access token"]
  token --> api["FastAPI verifies account"]
  api --> mapping["Store account-to-guest mapping"]
  mapping --> sync["Load linked profile on another device"]
```

Guest progress is browser-associated until the user signs in and links it. Account linking does not migrate arbitrary browser data until the guest profile exists on the server.

### Private room lifecycle

```mermaid
sequenceDiagram
  actor Host
  actor Guest
  participant API as FastAPI
  participant DB as Supabase Postgres
  participant RT as Supabase Realtime
  Host->>API: Create supported room
  API->>DB: Write waiting room
  Guest->>API: Join room
  API->>DB: Add participant and activate
  Host->>API: Submit move with room version
  API->>API: Check membership, turn, game rules, version
  API->>DB: Write valid move and next turn
  DB-->>RT: Publish room update
  RT-->>Host: Deliver private update
  RT-->>Guest: Deliver private update
```

Online private rooms currently support Chess, Tic-Tac-Toe, and Connect Four. Other two-player games in the catalogue are local pass-and-play only.

## Trust boundaries

- The browser receives only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (public project configuration).
- `SUPABASE_SERVICE_ROLE_KEY` is server-only. It must never have a `VITE_` prefix or be committed.
- FastAPI verifies Supabase access tokens before account, social, or room operations.
- The API is the trusted writer for room state. The browser reads authorized participant state through Supabase Realtime.
- Supabase row-level security limits room reads and realtime events to the room’s two assigned player IDs.
- Game scores are tied to one-use server-created sessions, score caps, and session expiry. The server does not validate every client-side move for solo games.
- Sensitive account and room actions use account-keyed write throttles; guest progression writes use guest-profile-keyed throttles. A second shared counter uses an HMAC of the network address (Vercel's trusted client-IP header on Vercel, the direct ASGI peer elsewhere) to make guest-ID rotation less effective. These are coarse abuse controls, not edge WAF or DDoS protection.
- Guest play remains available without Supabase; signed-in identity and online social features do not.

## Data stores

| Store | Main records | Responsibility |
|---|---|---|
| Arcade SQLite/PostgreSQL | `scores`, `game_sessions`, `guest_profiles`, `account_profiles`, `player_game_stats`, `player_achievements`, `player_favorites`, `player_inventory`, `coin_transactions`, `challenge_completions`, `api_rate_limits` | Guest profiles, score history, rewards, account-to-guest links, and shared account/profile/network throttle counters |
| Supabase Auth/Postgres | `auth.users`, `arcade_profiles`, `arcade_friend_requests`, `multiplayer_rooms` | Sign-in, handles and visibility, friend requests, and private room state |

The Supabase table definitions and RLS policies live in [`../supabase/migrations/202612050001_v3_private_rooms.sql`](../supabase/migrations/202612050001_v3_private_rooms.sql). Arcade tables and compatibility updates are initialized by [`../api/main.py`](../api/main.py).

## Local development

Use the templates in the root, `api/`, and `frontend/` `.env.example` files. Start FastAPI from `api/` on port 8000 and Vite from `frontend/` (usually port 5173). Apply the Supabase migration to a project before testing authenticated profiles or private rooms. Never place the server key in the frontend environment.
