from pathlib import Path


def test_multiplayer_room_rls_is_member_scoped_and_client_read_only():
    migration = Path(__file__).parents[1] / "supabase/migrations/202612050001_v3_private_rooms.sql"
    sql = " ".join(migration.read_text(encoding="utf-8").lower().split())

    assert "alter table public.multiplayer_rooms enable row level security" in sql
    assert "revoke insert, update, delete on public.multiplayer_rooms from anon, authenticated" in sql
    assert 'create policy "players can read their private rooms"' in sql
    assert "using (auth.uid() = host_uid or auth.uid() = guest_uid)" in sql


def test_realtime_room_events_require_room_membership():
    migration = Path(__file__).parents[1] / "supabase/migrations/202612050001_v3_private_rooms.sql"
    sql = " ".join(migration.read_text(encoding="utf-8").lower().split())

    # Supabase owns this managed table and enables RLS itself. A project
    # migration role cannot ALTER it; doing so makes hosted setup roll back.
    assert "alter table realtime.messages enable row level security" not in sql
    assert 'create policy "room players can receive private room events"' in sql
    assert "room.host_uid = auth.uid() or room.guest_uid = auth.uid()" in sql
