-- Cole tudo isto no "SQL Editor" do Supabase e clique em Run (uma vez só).
create table if not exists public.clientes (
  id text primary key,
  dono uuid not null default auth.uid() references auth.users(id) on delete cascade,
  dados jsonb not null,
  atualizado timestamptz not null default now()
);

alter table public.clientes enable row level security;

-- Cada usuário só enxerga e mexe nos próprios produtores.
create policy "dono le"      on public.clientes for select using (dono = auth.uid());
create policy "dono insere"  on public.clientes for insert with check (dono = auth.uid());
create policy "dono altera"  on public.clientes for update using (dono = auth.uid()) with check (dono = auth.uid());
create policy "dono apaga"   on public.clientes for delete using (dono = auth.uid());
