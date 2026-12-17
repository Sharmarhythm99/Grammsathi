create table opportunities(id uuid primary key default gen_random_uuid(), title text not null, type text not null, state text not null default 'Rajasthan', districts text[] default '{}', description text, eligibility text, deadline date, official_url text, status text not null default 'demo' check(status in('demo','pending','verified')), last_verified date, created_at timestamptz default now());
create table saved_opportunities(user_id uuid references auth.users on delete cascade, opportunity_id uuid references opportunities on delete cascade, primary key(user_id,opportunity_id));
create table contact_messages(id uuid primary key default gen_random_uuid(), name text not null, email text not null, message text not null, created_at timestamptz default now());
alter table opportunities enable row level security; alter table saved_opportunities enable row level security; alter table contact_messages enable row level security;
create policy opp_read on opportunities for select using(true); create policy opp_admin on opportunities for all using(is_admin()) with check(is_admin());
create policy own_saved_opp on saved_opportunities for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy contact_admin on contact_messages for select using(is_admin());
