-- New Supabase projects no longer open tables in `public` to the site automatically,
-- so every read failed with "permission denied". This gives the site's two roles
-- (anon = visitor, authenticated = signed-in) access to the tables. What each can actually
-- see or change is still decided by the row-level security rules on every table.
-- Safe to run again.

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- Tables added later get the same access.
alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated;
alter default privileges in schema public grant usage, select on sequences to anon, authenticated;
