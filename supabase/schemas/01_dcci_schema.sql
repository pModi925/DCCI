-- ============================================================================
-- Deoghar Chamber of Commerce & Industries (DCCI)
-- Declarative Schema: Tables, RLS Policies, Grants & RPC
-- ============================================================================

-- 1. site_settings (Key-Value JSONB Configuration)
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

grant select on table public.site_settings to anon, authenticated;
grant insert, update, delete on table public.site_settings to authenticated;

alter table public.site_settings enable row level security;

create policy "Public can read site_settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

create policy "Authenticated admins can insert site_settings"
  on public.site_settings for insert
  to authenticated
  with check ((select auth.uid()) is not null);

create policy "Authenticated admins can update site_settings"
  on public.site_settings for update
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

create policy "Authenticated admins can delete site_settings"
  on public.site_settings for delete
  to authenticated
  using ((select auth.uid()) is not null);

-- 2. notices (Notices, Memorandums, Letters, Election Results, Events)
create table if not exists public.notices (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  category text not null check (category in ('Notice', 'Memorandum', 'Letter', 'Result', 'Event')),
  language text not null default 'en' check (language in ('en', 'hi')),
  pdf_url text,
  published_date date not null default current_date,
  is_pinned boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notices_published_date on public.notices (published_date desc);
create index if not exists idx_notices_category on public.notices (category);

grant select on table public.notices to anon, authenticated;
grant insert, update, delete on table public.notices to authenticated;

alter table public.notices enable row level security;

create policy "Public can read notices"
  on public.notices for select
  to anon, authenticated
  using (true);

create policy "Authenticated admins can insert notices"
  on public.notices for insert
  to authenticated
  with check ((select auth.uid()) is not null);

create policy "Authenticated admins can update notices"
  on public.notices for update
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

create policy "Authenticated admins can delete notices"
  on public.notices for delete
  to authenticated
  using ((select auth.uid()) is not null);

-- 3. members (Chamber Member Directory & Annual Fee Status)
create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  serial_no integer not null,
  name text not null,
  firm_name text not null,
  mobile text not null,
  category text not null check (category in ('Life', 'General', 'Corporate', 'Patron', 'Affiliated')),
  annual_fee_paid boolean not null default false,
  joined_year integer not null default extract(year from now())::integer
);

create index if not exists idx_members_serial_no on public.members (serial_no asc);
create index if not exists idx_members_category on public.members (category);

grant select on table public.members to anon, authenticated;
grant insert, update, delete on table public.members to authenticated;

alter table public.members enable row level security;

create policy "Public can read members"
  on public.members for select
  to anon, authenticated
  using (true);

create policy "Authenticated admins can insert members"
  on public.members for insert
  to authenticated
  with check ((select auth.uid()) is not null);

create policy "Authenticated admins can update members"
  on public.members for update
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

create policy "Authenticated admins can delete members"
  on public.members for delete
  to authenticated
  using ((select auth.uid()) is not null);

-- 4. grievances (Member & Trader Grievance Tickets)
create table if not exists public.grievances (
  id uuid primary key default gen_random_uuid(),
  ticket_id text unique not null,
  member_name text not null,
  firm_name text not null default '',
  mobile text not null,
  email text not null default '',
  subject text not null,
  description text not null,
  status text not null default 'Pending' check (status in ('Pending', 'In Review', 'Resolved')),
  admin_notes text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_grievances_ticket_id on public.grievances (ticket_id);
create index if not exists idx_grievances_status on public.grievances (status);

grant insert on table public.grievances to anon;
grant select, insert, update, delete on table public.grievances to authenticated;

alter table public.grievances enable row level security;

create policy "Public can submit grievances"
  on public.grievances for insert
  to anon, authenticated
  with check (char_length(trim(ticket_id)) > 0 and char_length(trim(subject)) > 0);

create policy "Authenticated admins can read grievances"
  on public.grievances for select
  to authenticated
  using ((select auth.uid()) is not null);

create policy "Authenticated admins can update grievances"
  on public.grievances for update
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

create policy "Authenticated admins can delete grievances"
  on public.grievances for delete
  to authenticated
  using ((select auth.uid()) is not null);

-- Secure public ticket lookup by exact Ticket ID
create or replace function public.lookup_grievance_by_ticket(p_ticket_id text)
returns table (
  ticket_id text,
  member_name text,
  firm_name text,
  subject text,
  status text,
  admin_notes text,
  created_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  select
    g.ticket_id,
    g.member_name,
    g.firm_name,
    g.subject,
    g.status,
    g.admin_notes,
    g.created_at
  from public.grievances g
  where upper(g.ticket_id) = upper(trim(p_ticket_id))
  limit 1;
$$;

revoke all on function public.lookup_grievance_by_ticket(text) from public;
grant execute on function public.lookup_grievance_by_ticket(text) to anon, authenticated;

-- 5. gallery_items (Events, Delegations, Press Clips, Videos)
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('Events', 'Delegations', 'Press', 'Video')),
  media_url text not null,
  media_type text not null default 'image' check (media_type in ('image', 'video')),
  event_date date not null default current_date
);

create index if not exists idx_gallery_event_date on public.gallery_items (event_date desc);

grant select on table public.gallery_items to anon, authenticated;
grant insert, update, delete on table public.gallery_items to authenticated;

alter table public.gallery_items enable row level security;

create policy "Public can read gallery_items"
  on public.gallery_items for select
  to anon, authenticated
  using (true);

create policy "Authenticated admins can insert gallery_items"
  on public.gallery_items for insert
  to authenticated
  with check ((select auth.uid()) is not null);

create policy "Authenticated admins can update gallery_items"
  on public.gallery_items for update
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

create policy "Authenticated admins can delete gallery_items"
  on public.gallery_items for delete
  to authenticated
  using ((select auth.uid()) is not null);

-- 6. leadership (President, General Secretary, Treasurer & Office Bearers)
create table if not exists public.leadership (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  message text not null,
  photo_url text,
  display_order integer not null default 1
);

grant select on table public.leadership to anon, authenticated;
grant insert, update, delete on table public.leadership to authenticated;

alter table public.leadership enable row level security;

create policy "Public can read leadership"
  on public.leadership for select
  to anon, authenticated
  using (true);

create policy "Authenticated admins can insert leadership"
  on public.leadership for insert
  to authenticated
  with check ((select auth.uid()) is not null);

create policy "Authenticated admins can update leadership"
  on public.leadership for update
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

create policy "Authenticated admins can delete leadership"
  on public.leadership for delete
  to authenticated
  using ((select auth.uid()) is not null);
