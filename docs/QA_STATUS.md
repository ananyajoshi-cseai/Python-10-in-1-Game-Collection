# V3.2 QA status

V3.2 is a beta, not a stable release. This page separates automated checks run from hosted checks. Hosted QA is being performed against a dedicated Supabase test project; production accounts and data are not used.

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

### Hosted QA run — 2026-12-11

Environment: dedicated `pixel-pop-arcade-qa` Supabase project. No credentials are recorded here.

| Check | Result | Evidence / blocker |
|---|---|---|
| Backend automated suite | **Passed** | 17 tests passed locally. |
| Frontend automated suite | **Passed** | 7 tests passed locally. |
| Frontend production build | **Passed** | TypeScript and Vite production build completed. |
| Create QA Supabase project | **Passed** | Separate project is healthy and isolated from the production project. |
| Apply private-room migration | **Passed after fix** | Initial run failed at `ALTER TABLE realtime.messages ENABLE ROW LEVEL SECURITY` with `ERROR: 42501: must be owner of table messages`. The migration now relies on Supabase's existing RLS on its managed table; rerun completed successfully in the isolated QA project. |
| Confirm database schema and policies | **Passed (read-only check)** | `public.multiplayer_rooms`, `public.arcade_profiles`, and `public.arcade_friend_requests` exist; `realtime.messages` RLS is enabled; the room table has one policy and the scoped Realtime policy is present. |
| Sign-up/sign-in/sign-out/password recovery/update | **Blocked** | QA frontend/backend are not configured to this test project and no dedicated test accounts are available in this session. |
| Guest progress migration and cross-browser sync | **Blocked** | Requires configured QA app and dedicated accounts. |
| Room RLS and client mutation denial | **Blocked** | Table and policy are installed, but checks as participant, unrelated user, and client writer were not run; static and schema-presence checks are not runtime authorization evidence. |
| Realtime authorization | **Blocked** | Managed `realtime.messages` has RLS enabled and the app policy is installed, but authorized and unauthorized subscriptions were not exercised. |
| Chess, Tic-Tac-Toe, Connect Four two-account matches | **Blocked** | Requires room schema, QA app configuration, and two dedicated accounts. |
| Disconnect/rejoin/reconnect/rematch | **Blocked** | Requires working hosted rooms and two test accounts. |

The first QA run exposed a migration defect: the project SQL role cannot alter Supabase's managed `realtime.messages` table, even though RLS is already enabled there. The migration now relies on Supabase's existing RLS setting and creates the app's scoped policy. The corrected migration and resulting schema/policy presence were verified in the isolated QA project. Presence checks do not prove policy behavior; the remaining checks still need to be exercised with a configured QA app and dedicated accounts.

Do not use production player accounts as test fixtures. Do not put project credentials or recovery tokens in this report.

## Later release work

Playwright coverage for all 49 experiences, backend modularization, performance measurements, monitoring, mobile/accessibility audits, PWA/offline support, user testing, and genuine screenshots/GIFs remain separate V3.3–V3.5 work. The beta has no measured Lighthouse score, external tester count, or completed-round total to report yet.
