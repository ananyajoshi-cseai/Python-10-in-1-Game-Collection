# Changelog

## 3.2.0-beta.1 — Stability & Security (in progress)

- Added account password recovery and password updates through Supabase Auth.
- Added strict API request schemas, bounded multiplayer move payloads, and shared database rate limits.
- Added a Vercel client-network rate limit to make guest-ID rotation less effective; this is a coarse abuse control, not a complete DDoS defense.
- Expanded regression coverage for profile ownership, invalid request fields, duplicate score rewards, and rate-limit behavior.
- Documented remaining live Supabase, multi-account multiplayer, and solo-score verification work. This beta is not a stable release.

## 3.1.0 — Toolbox Update

- Added nine browser-local tools: Password Generator, Spin the Wheel, Color Palette, Focus Timer, Random Picker, Pixel Art Studio, Smart Calculator, QR Generator, and Mini Music Studio.
- Added shareable `/tools/` routes and separated tool activity from game scoring and progression.
- Refreshed the README with the toolbox, six-world catalog, architecture, game guide, badges, and release roadmap.

## 3.0.0-beta.1 — Arcade Worlds

- Added a personalized home hub, six themed worlds, Pixel Passport, recommendations, and normalized category skill ratings.
- Expanded the arcade from 30 to 40 games, including local Chess, Checkers, and Ludo, arcade action games, Nonogram, and other puzzles.
- Added adaptive Tic-Tac-Toe difficulty, generated Nonogram puzzles, and a puzzle hint.
- Added Supabase email/password account linking, cross-device profile lookup, account deletion, player handles, privacy settings, and friend requests.
- Added private Chess, Tic-Tac-Toe, and Connect Four rooms with server-validated moves and Realtime updates.
- Expanded progression to 100 achievements, added world mastery rewards, cosmetics, challenges, and rematches.
- Added Supabase configuration and migration instructions. Hosted account and online-room flows require a configured Supabase project.
