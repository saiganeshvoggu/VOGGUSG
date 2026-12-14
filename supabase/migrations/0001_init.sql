-- Portfolio schema, Row Level Security, storage buckets and rate limiting.

create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

create table public.site_settings (
  id int primary key default 1 check (id = 1),
  name text not null,
  headline text not null,
  location text not null,
  email text not null,
  phone text not null default '',
  github_url text not null default '',
  portfolio_repo_url text not null default '',
  hero_title text not null,
  hero_intro text not null,
  availability text not null default '',
  summary text not null,
  learning text not null default '',
  seo_title text not null,
  seo_description text not null,
  resume_path text,
  updated_at timestamptz not null default now()
);

create table public.skill_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  items text not null,
  visible boolean not null default true,
  sort_order int not null default 0
);

create table public.experience (
  id uuid primary key default gen_random_uuid(),
  role text not null,
  company text not null,
  start_date date not null,
  end_date date,
  bullets text[] not null default '{}',
  visible boolean not null default true,
  sort_order int not null default 0,
  check (end_date is null or end_date >= start_date)
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('soc','personal')),
  title text not null,
  description text not null,
  highlights text[] not null default '{}',
  tags text[] not null default '{}',
  repo_url text not null default '' check (repo_url = '' or repo_url like 'https://%'),
  docs_url text not null default '' check (docs_url = '' or docs_url like 'https://%'),
  images text[] not null default '{}',
  featured boolean not null default false,
  visible boolean not null default true,
  sort_order int not null default 0
);

create table public.certifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null,
  status text not null check (status in ('active','in_progress','expired','completed')),
  date_label text not null default '',
  visible boolean not null default true,
  sort_order int not null default 0
);

create table public.education (
  id uuid primary key default gen_random_uuid(),
  qualification text not null,
  institution text not null,
  date_label text not null default '',
  visible boolean not null default true,
  sort_order int not null default 0
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) <= 100),
  email text not null check (char_length(email) <= 254),
  subject text not null check (char_length(subject) <= 150),
  message text not null check (char_length(message) <= 4000),
  created_at timestamptz not null default now()
);

create table public.rate_limits (
  key text primary key,
  hits int not null,
  window_start timestamptz not null
);

-- Fixed-window limiter. Returns true while the caller is within the limit.
create or replace function public.check_rate_limit(p_key text, p_max int, p_window_seconds int)
returns boolean language plpgsql security definer set search_path = '' as $$
declare current_hits int;
begin
  delete from public.rate_limits where window_start < now() - interval '1 day';
  insert into public.rate_limits as r (key, hits, window_start) values (p_key, 1, now())
  on conflict (key) do update set
    hits = case when r.window_start < now() - make_interval(secs => p_window_seconds) then 1 else r.hits + 1 end,
    window_start = case when r.window_start < now() - make_interval(secs => p_window_seconds) then now() else r.window_start end
  returning hits into current_hits;
  return current_hits <= p_max;
end $$;

revoke all on function public.check_rate_limit(text, int, int) from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, int, int) to service_role;

-- Row Level Security: everyone reads visible content, only admins write.
alter table public.admins enable row level security;
alter table public.site_settings enable row level security;
alter table public.contact_messages enable row level security;
alter table public.rate_limits enable row level security;

revoke all on public.admins, public.contact_messages, public.rate_limits from anon, authenticated;
grant select, delete on public.contact_messages to authenticated;
grant all on public.admins, public.contact_messages, public.rate_limits to service_role;

create policy "admin reads messages" on public.contact_messages for select to authenticated using (public.is_admin());
create policy "admin deletes messages" on public.contact_messages for delete to authenticated using (public.is_admin());

grant select on public.site_settings to anon;
grant select, insert, update on public.site_settings to authenticated;
grant all on public.site_settings to service_role;
create policy "public reads settings" on public.site_settings for select to anon, authenticated using (true);
create policy "admin inserts settings" on public.site_settings for insert to authenticated with check (public.is_admin());
create policy "admin updates settings" on public.site_settings for update to authenticated using (public.is_admin()) with check (public.is_admin());

do $$
declare t text;
begin
  foreach t in array array['skill_groups','experience','projects','certifications','education'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select on public.%I to anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('create policy "public reads visible" on public.%I for select to anon, authenticated using (visible or public.is_admin())', t);
    execute format('create policy "admin inserts" on public.%I for insert to authenticated with check (public.is_admin())', t);
    execute format('create policy "admin updates" on public.%I for update to authenticated using (public.is_admin()) with check (public.is_admin())', t);
    execute format('create policy "admin deletes" on public.%I for delete to authenticated using (public.is_admin())', t);
  end loop;
end $$;

-- Storage: project images are public; the resume bucket is private and served by /resume.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('media', 'media', true, 4194304, array['image/png','image/jpeg','image/webp']),
  ('resume', 'resume', false, 4194304, array['application/pdf'])
on conflict (id) do nothing;

create policy "admin manages files" on storage.objects for all to authenticated
  using (bucket_id in ('media','resume') and public.is_admin())
  with check (bucket_id in ('media','resume') and public.is_admin());
