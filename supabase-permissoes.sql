-- Só rode se o site avisar "permission denied" / "Falta liberar a tabela".
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.clientes to authenticated;
