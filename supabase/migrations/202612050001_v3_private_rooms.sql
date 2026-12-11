-- V3 private turn-based rooms (Chess, Tic-Tac-Toe, Connect Four).
-- Browsers may read rooms they belong to. Only the trusted API writes game state.
create table if not exists public.multiplayer_rooms (
  id uuid primary key default gen_random_uuid(),
  game_id text not null check (game_id in ('chess', 'tic-tac-toe', 'connect-four')),
  host_uid uuid not null references auth.users(id) on delete cascade,
  guest_uid uuid references auth.users(id) on delete set null,
  current_turn uuid not null references auth.users(id) on delete cascade,
  state jsonb not null,
  version integer not null default 0 check (version >= 0),
  status text not null default 'waiting' check (status in ('waiting', 'active', 'complete', 'cancelled')),
  winner_uid uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (guest_uid is null or guest_uid <> host_uid),
  check (current_turn = host_uid or current_turn = guest_uid)
);

create index if not exists multiplayer_rooms_host_idx on public.multiplayer_rooms(host_uid, created_at desc);
create index if not exists multiplayer_rooms_guest_idx on public.multiplayer_rooms(guest_uid, created_at desc);
alter table public.multiplayer_rooms enable row level security;
revoke insert, update, delete on public.multiplayer_rooms from anon, authenticated;
grant select on public.multiplayer_rooms to authenticated;

create policy "players can read their private rooms"
  on public.multiplayer_rooms for select to authenticated
  using (auth.uid() = host_uid or auth.uid() = guest_uid);

create table if not exists public.arcade_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  is_private boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.arcade_friend_requests (
  id uuid primary key default gen_random_uuid(),
  sender_uid uuid not null references auth.users(id) on delete cascade,
  recipient_uid uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (sender_uid <> recipient_uid),
  unique (sender_uid, recipient_uid)
);
create index if not exists arcade_friend_requests_recipient_idx on public.arcade_friend_requests(recipient_uid, status);
alter table public.arcade_profiles enable row level security;
alter table public.arcade_friend_requests enable row level security;
revoke all on public.arcade_profiles, public.arcade_friend_requests from anon, authenticated;

do $$ begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'multiplayer_rooms'
  ) then
    alter publication supabase_realtime add table public.multiplayer_rooms;
  end if;
end $$;

-- A room topic is private and readable only to its two assigned players.
-- Supabase manages RLS on realtime.messages and does not grant project roles
-- ownership of that system table. Keep the policy below, but do not ALTER the
-- managed table; attempting to enable RLS here makes the whole migration fail.
create policy "room players can receive private room events"
  on realtime.messages for select to authenticated
  using (
    extension = 'broadcast'
    and exists (
      select 1 from public.multiplayer_rooms room
      where room.id::text = split_part(realtime.topic(), ':', 2)
        and (room.host_uid = auth.uid() or room.guest_uid = auth.uid())
    )
  );

-- The trusted API uses its server-only Supabase service key for room creation,
-- invitations and validated moves. It must never be exposed to the frontend.
