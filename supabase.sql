-- Supabase > SQL Editor'de bir kez çalıştır.
create table public.skorlar (
  id bigint generated always as identity primary key,
  oyuncu_adi text not null check (char_length(oyuncu_adi) between 1 and 16),
  puan integer not null check (puan between 0 and 10000),
  created_at timestamptz not null default now()
);

alter table public.skorlar enable row level security;

create policy "herkes okuyabilir" on public.skorlar
  for select to anon using (true);
create policy "herkes ekleyebilir" on public.skorlar
  for insert to anon with check (true);

-- Yalnızca okuma ve ekleme. Güncelleme ve silme izni yok.
revoke all on public.skorlar from anon;
grant select, insert on public.skorlar to anon;
