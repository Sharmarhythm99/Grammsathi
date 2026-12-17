create extension if not exists vector;
create table profiles(id uuid primary key references auth.users on delete cascade, full_name text, state text default 'Rajasthan', district text, language text default 'hi', created_at timestamptz default now());
create table user_roles(user_id uuid primary key references auth.users on delete cascade, role text not null default 'user' check(role in('user','admin')));
create table schemes(id uuid primary key default gen_random_uuid(), name text not null, category text not null, state text not null default 'Rajasthan', districts text[] default '{}', audience text[] default '{}', benefits text, eligibility text, application_process text, official_url text, source_url text, status text not null default 'demo' check(status in('demo','pending','verified')), last_verified date, created_at timestamptz default now(), updated_at timestamptz default now());
create index on schemes(state,category);
create table scheme_documents(id uuid primary key default gen_random_uuid(), scheme_id uuid not null references schemes on delete cascade, name text not null);
create table document_checklists(user_id uuid references auth.users on delete cascade, scheme_id uuid references schemes on delete cascade, checked uuid[] default '{}', updated_at timestamptz default now(), primary key(user_id,scheme_id));
create table saved_schemes(user_id uuid references auth.users on delete cascade, scheme_id uuid references schemes on delete cascade, primary key(user_id,scheme_id));
create table conversations(id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade, created_at timestamptz default now());
create table messages(id uuid primary key default gen_random_uuid(), conversation_id uuid not null references conversations on delete cascade, role text not null, content text not null, sources jsonb, created_at timestamptz default now());
create table knowledge_documents(id uuid primary key default gen_random_uuid(), title text not null, source_url text not null, organization text, category text, state text default 'Rajasthan', last_verified date, status text not null default 'pending' check(status in('pending','verified','outdated')), content text not null, processing text not null default 'pending', error text, created_at timestamptz default now());
create table knowledge_chunks(id uuid primary key default gen_random_uuid(), document_id uuid not null references knowledge_documents on delete cascade, content text not null, embedding vector(1536));
create index on knowledge_chunks using hnsw(embedding vector_cosine_ops);
create table ai_requests(id uuid primary key default gen_random_uuid(), ok boolean, retrieved int, ms int, created_at timestamptz default now());
create table audit_log(id uuid primary key default gen_random_uuid(), actor uuid, action text, detail jsonb, created_at timestamptz default now());

create function is_admin() returns boolean language sql security definer stable as $$ select exists(select 1 from user_roles where user_id=auth.uid() and role='admin') $$;
create function match_chunks(q vector(1536), k int) returns table(content text, title text, source_url text, last_verified date, similarity float) language sql stable as $$
 select c.content,d.title,d.source_url,d.last_verified,1-(c.embedding<=>q) from knowledge_chunks c join knowledge_documents d on d.id=c.document_id
 where d.status='verified' order by c.embedding<=>q limit k $$;

alter table profiles enable row level security; alter table user_roles enable row level security; alter table schemes enable row level security; alter table scheme_documents enable row level security;
alter table document_checklists enable row level security; alter table saved_schemes enable row level security; alter table conversations enable row level security; alter table messages enable row level security;
alter table knowledge_documents enable row level security; alter table knowledge_chunks enable row level security; alter table ai_requests enable row level security; alter table audit_log enable row level security;
create policy own_profile on profiles for all using(id=auth.uid()) with check(id=auth.uid());
create policy own_role_read on user_roles for select using(user_id=auth.uid());
create policy schemes_read on schemes for select using(true); create policy schemes_admin on schemes for all using(is_admin()) with check(is_admin());
create policy sdocs_read on scheme_documents for select using(true); create policy sdocs_admin on scheme_documents for all using(is_admin()) with check(is_admin());
create policy own_chk on document_checklists for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy own_saved on saved_schemes for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy own_conv on conversations for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy own_msg on messages for all using(exists(select 1 from conversations c where c.id=conversation_id and c.user_id=auth.uid())) with check(exists(select 1 from conversations c where c.id=conversation_id and c.user_id=auth.uid()));
create policy kd_admin on knowledge_documents for all using(is_admin()) with check(is_admin());
create policy kc_admin on knowledge_chunks for all using(is_admin()) with check(is_admin());
create policy air_admin on ai_requests for select using(is_admin());
create policy audit_admin on audit_log for select using(is_admin());
-- Make yourself admin: insert into user_roles(user_id,role) values('<your-auth-uid>','admin');
