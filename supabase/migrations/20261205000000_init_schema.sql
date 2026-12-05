-- =====================================================================
--  ALARM & PENGINGAT TERJADWAL - pengaturan database Supabase
--  Cara pakai: Supabase Dashboard > SQL Editor > New query > tempel
--  seluruh isi file ini > Run. Aman dijalankan berulang kali.
--
--  Isi:
--   1) tabel alarms, events, user_settings (data per pengguna)
--   2) trigger "yang terbaru menang" + batas jumlah baris
--   3) Row Level Security (RLS): pengguna hanya bisa melihat dan
--      mengubah datanya sendiri
--   4) GRANT ke role "authenticated" (wajib sejak Supabase tidak lagi
--      membuka tabel baru ke Data API secara otomatis)
--  Riwayat alarm dan tema sengaja TIDAK disinkronkan (tersimpan per perangkat).
-- =====================================================================

-- ---------- 1) TABEL ----------
create table if not exists public.alarms (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  id         bigint      not null,
  h          smallint    not null check (h between 0 and 23),
  m          smallint    not null check (m between 0 and 59),
  label      text        not null default 'Alarm' check (char_length(label) <= 30),
  note       text        not null default ''      check (char_length(note) <= 120),
  cat        text        not null default 'Umum'  check (cat in ('Umum', 'Kerja', 'Kuliah', 'Pribadi')),
  days       smallint[]  not null default '{}'    check (cardinality(days) <= 7 and days <@ array[0,1,2,3,4,5,6]::smallint[]),
  on_date    date,
  tone       smallint    not null default 0 check (tone between 0 and 2),
  enabled    boolean     not null default false,
  deleted    boolean     not null default false,
  u          bigint      not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists public.events (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  id         bigint      not null,
  title      text        not null default 'Acara' check (char_length(title) <= 40),
  on_date    date        not null,
  h          smallint    not null check (h between 0 and 23),
  m          smallint    not null check (m between 0 and 59),
  rep        text        not null default '' check (rep in ('', 'd', 'w', 'm', 'y')),
  allday     boolean     not null default false,
  deleted    boolean     not null default false,
  u          bigint      not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists public.user_settings (
  user_id    uuid        primary key default auth.uid() references auth.users (id) on delete cascade,
  cfg        jsonb       not null default '{}'::jsonb check (jsonb_typeof(cfg) = 'object' and pg_column_size(cfg) <= 2048),
  wc         jsonb       not null default '[]'::jsonb check (jsonb_typeof(wc) = 'array' and jsonb_array_length(wc) <= 30 and pg_column_size(wc) <= 4096),
  u          bigint      not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists alarms_pull_idx on public.alarms (user_id, updated_at);
create index if not exists events_pull_idx on public.events (user_id, updated_at);

-- ---------- 2) TRIGGER ----------
-- "Yang terbaru menang": jika u (waktu ubah dari aplikasi) yang masuk lebih lama
-- dari yang sudah tersimpan, perubahan diabaikan. updated_at selalu diisi server.
create or replace function public.lww_touch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and new.u < old.u then
    return null;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists alarms_lww on public.alarms;
create trigger alarms_lww before insert or update on public.alarms
  for each row execute function public.lww_touch();

drop trigger if exists events_lww on public.events;
create trigger events_lww before insert or update on public.events
  for each row execute function public.lww_touch();

drop trigger if exists settings_lww on public.user_settings;
create trigger settings_lww before insert or update on public.user_settings
  for each row execute function public.lww_touch();

-- Batas jumlah baris per pengguna (sama dengan batas di aplikasi).
-- Baris dengan id yang sama (upsert/ubah) tidak dihitung sebagai tambahan.
create or replace function public.limit_alarms()
returns trigger
language plpgsql
set search_path = ''
as $$
declare n integer;
begin
  if new.deleted then
    return new;
  end if;
  select count(*) into n from public.alarms
   where user_id = new.user_id and not deleted and id <> new.id;
  if n >= 300 then
    raise exception 'Batas 300 alarm per pengguna tercapai' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create or replace function public.limit_events()
returns trigger
language plpgsql
set search_path = ''
as $$
declare n integer;
begin
  if new.deleted then
    return new;
  end if;
  select count(*) into n from public.events
   where user_id = new.user_id and not deleted and id <> new.id;
  if n >= 1000 then
    raise exception 'Batas 1000 acara per pengguna tercapai' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

drop trigger if exists alarms_limit on public.alarms;
create trigger alarms_limit before insert on public.alarms
  for each row execute function public.limit_alarms();

drop trigger if exists events_limit on public.events;
create trigger events_limit before insert on public.events
  for each row execute function public.limit_events();

-- ---------- 3) ROW LEVEL SECURITY ----------
alter table public.alarms        enable row level security;
alter table public.events        enable row level security;
alter table public.user_settings enable row level security;

drop policy if exists alarms_pemilik on public.alarms;
create policy alarms_pemilik on public.alarms
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists events_pemilik on public.events;
create policy events_pemilik on public.events
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists settings_pemilik on public.user_settings;
create policy settings_pemilik on public.user_settings
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- ---------- 4) GRANT (tanpa akses untuk pengunjung yang belum login) ----------
revoke all on table public.alarms        from anon;
revoke all on table public.events        from anon;
revoke all on table public.user_settings from anon;

grant select, insert, update, delete on table public.alarms        to authenticated;
grant select, insert, update, delete on table public.events        to authenticated;
grant select, insert, update, delete on table public.user_settings to authenticated;

-- =====================================================================
--  OPSIONAL: bersihkan penanda hapus yang sudah lebih dari 60 hari
--  (jalankan manual kapan saja; hapus tanda "--" di depan barisnya)
-- =====================================================================
-- delete from public.alarms where deleted and updated_at < now() - interval '60 days';
-- delete from public.events where deleted and updated_at < now() - interval '60 days';

-- =====================================================================
--  CEK HASIL (jalankan terpisah setelah di atas berhasil):
--  Ketiga tabel harus tampil dengan rowsecurity = true
-- =====================================================================
-- select tablename, rowsecurity from pg_tables
--  where schemaname = 'public' and tablename in ('alarms', 'events', 'user_settings');
