create table ai_settings(key text primary key, value text not null, updated_at timestamptz default now());
alter table ai_settings enable row level security;
create policy ai_settings_admin on ai_settings for all using(is_admin()) with check(is_admin());
create policy profiles_admin_read on profiles for select using(is_admin());
