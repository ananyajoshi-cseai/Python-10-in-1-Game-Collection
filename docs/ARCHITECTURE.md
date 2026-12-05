# Pixel Pop Arcade V3 architecture

```mermaid
flowchart TD
  browser[Browser: React and TypeScript] --> api[FastAPI: sessions, scores, profile APIs]
  browser --> supaauth[Supabase Auth: email accounts]
  browser --> realtime[Supabase Realtime: private room updates]
  api --> postgres[PostgreSQL: arcade scores and progression]
  api --> supaadmin[Supabase Auth and private room service]
  supaadmin --> supabase[(Supabase Postgres: rooms, handles, friendships)]
  realtime --> supabase
```

## Trust boundaries

- The browser only receives the Supabase public anon key. The service-role key stays in the API environment.
- The API verifies account access tokens with Supabase Auth before serving account, friend, or room operations.
- Account-linked guest profile IDs are checked against the authenticated account on profile, score, and reward routes.
- Room moves are validated by FastAPI and written with a version check. The client cannot write room rows directly; Supabase row-level security grants read access only to the two participants.
- Guest play works without Supabase. Guest profiles stay in the arcade PostgreSQL database and browser storage until linked.

## Local development

Set the V3 variables from `.env.example`. Apply `supabase/migrations/202612050001_v3_private_rooms.sql` to the Supabase project. The arcade API creates its `account_profiles` table in its own PostgreSQL database at startup. Never configure the service-role key as a frontend `VITE_` variable.
