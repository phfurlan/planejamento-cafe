-- Rode no SQL Editor do Supabase para FECHAR o acesso sem login (volta ao modo seguro).
drop policy if exists "aberto le" on public.clientes;
drop policy if exists "aberto insere" on public.clientes;
drop policy if exists "aberto altera" on public.clientes;
drop policy if exists "aberto apaga" on public.clientes;
revoke all on public.clientes from anon;
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.clientes to authenticated;
-- Linhas gravadas sem login ficam sem dono e ninguém as vê. Se houver alguma que você queira manter,
-- atribua ao seu usuário antes: update public.clientes set dono = (select id from auth.users limit 1) where dono is null;
-- Depois, se quiser, apague as órfãs: delete from public.clientes where dono is null;
alter table public.clientes force row level security;
