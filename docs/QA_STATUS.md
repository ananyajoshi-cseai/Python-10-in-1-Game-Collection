# V3.2 QA status

V3.2 is a beta, not a stable release. This page separates automated checks run from hosted checks that still need dedicated test accounts and a configured Supabase project.

## Automated checks in the repository

| Area | What the local tests cover | What they do not prove |
|---|---|---|
| Profiles and account ownership | A linked guest profile denies missing and wrong account identities. | Supabase Auth behavior for a real expired session or account on a deployed site. |
| Supabase tokens | The API rejects a token when the Auth endpoint returns HTTP 401. | Provider-side token refresh and recovery email delivery. |
| Score submissions | Session/game/name matching, score caps, one-use submission, and no duplicate progression reward. | That the player legitimately completed a client-computed solo round. |
| Write throttling | Per-guest thresholds and a network limit that blocks guest-ID rotation. | Protection against distributed abuse, IP rotation, or denial-of-service traffic. |
| Multiplayer request rules | Room request models and server move validation remain covered by API behavior and CI. | End-to-end play between two real Supabase users. |
| Row Level Security | Static contract tests check that the migration enables room RLS, restricts reads to room members, denies client writes, and scopes Realtime reads. | Runtime enforcement in the hosted Supabase database; that requires a live project and test users. |

## Hosted checks still required

- Register, sign in, recover a password, update it, and sign out with a dedicated test account.
- Link a guest profile, then verify the same progress in a separate browser/device session.
- Use separate accounts to play Chess, Tic-Tac-Toe, and Connect Four through rematches, disconnects, and reconnects.
- Verify hosted RLS behavior for unrelated users, room participants, and Realtime messages.
- Replay or server-verify solo scoring for deterministic games before treating leaderboard scores as proof of game completion.

These checks need temporary test accounts in the configured Supabase project. Do not use production player accounts as test fixtures.

## Later release work

Playwright coverage for all 49 experiences, backend modularization, performance measurements, monitoring, mobile/accessibility audits, PWA/offline support, user testing, and genuine screenshots/GIFs remain separate V3.3–V3.5 work. The beta has no measured Lighthouse score, external tester count, or completed-round total to report yet.
