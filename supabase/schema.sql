-- ============================================================================
-- Deoghar Chamber of Commerce & Industries (DCCI)
-- Complete PostgreSQL Schema, RLS Policies, Storage Buckets & Seed Data
-- ============================================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. site_settings (Key-Value JSONB Configuration)
-- ----------------------------------------------------------------------------
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

create policy "Public can read site_settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

create policy "Authenticated admins can manage site_settings"
  on public.site_settings for all
  to authenticated
  using (true)
  with check (true);

-- ----------------------------------------------------------------------------
-- 2. notices (Notices, Memorandums, Letters, Election Results, Events)
-- ----------------------------------------------------------------------------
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

alter table public.notices enable row level security;

create policy "Public can read notices"
  on public.notices for select
  to anon, authenticated
  using (true);

create policy "Authenticated admins can manage notices"
  on public.notices for all
  to authenticated
  using (true)
  with check (true);

-- ----------------------------------------------------------------------------
-- 3. members (Chamber Member Directory & Annual Fee Status)
-- ----------------------------------------------------------------------------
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

alter table public.members enable row level security;

create policy "Public can read members"
  on public.members for select
  to anon, authenticated
  using (true);

create policy "Authenticated admins can manage members"
  on public.members for all
  to authenticated
  using (true)
  with check (true);

-- ----------------------------------------------------------------------------
-- 4. grievances (Member & Trader Grievance Tickets)
-- ----------------------------------------------------------------------------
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

alter table public.grievances enable row level security;

-- Anyone can submit a grievance ticket
create policy "Public can submit grievances"
  on public.grievances for insert
  to anon, authenticated
  with check (true);

-- Only authenticated admins can list/update/delete all grievances
create policy "Authenticated admins can read grievances"
  on public.grievances for select
  to authenticated
  using (true);

create policy "Authenticated admins can update grievances"
  on public.grievances for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated admins can delete grievances"
  on public.grievances for delete
  to authenticated
  using (true);

-- Secure public ticket lookup by exact Ticket ID (prevents enumerating all tickets)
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

grant execute on function public.lookup_grievance_by_ticket(text) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 5. gallery_items (Events, Delegations, Press Clips, Videos)
-- ----------------------------------------------------------------------------
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('Events', 'Delegations', 'Press', 'Video')),
  media_url text not null,
  media_type text not null default 'image' check (media_type in ('image', 'video')),
  event_date date not null default current_date
);

create index if not exists idx_gallery_event_date on public.gallery_items (event_date desc);

alter table public.gallery_items enable row level security;

create policy "Public can read gallery_items"
  on public.gallery_items for select
  to anon, authenticated
  using (true);

create policy "Authenticated admins can manage gallery_items"
  on public.gallery_items for all
  to authenticated
  using (true)
  with check (true);

-- ----------------------------------------------------------------------------
-- 6. leadership (President, General Secretary, Treasurer & Office Bearers)
-- ----------------------------------------------------------------------------
create table if not exists public.leadership (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  message text not null,
  photo_url text,
  display_order integer not null default 1
);

alter table public.leadership enable row level security;

create policy "Public can read leadership"
  on public.leadership for select
  to anon, authenticated
  using (true);

create policy "Authenticated admins can manage leadership"
  on public.leadership for all
  to authenticated
  using (true)
  with check (true);

-- ----------------------------------------------------------------------------
-- 7. Storage Buckets: dcci-pdfs & dcci-gallery (Public Read, Admin Write)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('dcci-pdfs', 'dcci-pdfs', true, 15728640, array['application/pdf']),
  ('dcci-gallery', 'dcci-gallery', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4'])
on conflict (id) do nothing;

-- Storage RLS for dcci-pdfs
create policy "Public can view dcci-pdfs"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'dcci-pdfs');

create policy "Authenticated admins can upload dcci-pdfs"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'dcci-pdfs');

create policy "Authenticated admins can update dcci-pdfs"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'dcci-pdfs');

create policy "Authenticated admins can delete dcci-pdfs"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'dcci-pdfs');

-- Storage RLS for dcci-gallery
create policy "Public can view dcci-gallery"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'dcci-gallery');

create policy "Authenticated admins can upload dcci-gallery"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'dcci-gallery');

create policy "Authenticated admins can update dcci-gallery"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'dcci-gallery');

create policy "Authenticated admins can delete dcci-gallery"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'dcci-gallery');

-- ============================================================================
-- 8. Seed Data
-- ============================================================================

-- Site Settings
insert into public.site_settings (key, value) values
  ('hero_headline', '"Voice of Trade, Commerce & Industry in Deoghar"'::jsonb),
  ('hero_subheadline', '"Empowering entrepreneurs, safeguarding merchant interests, and driving industrial & commercial growth across Baba Baidyanath Dham and Santhal Pargana."'::jsonb),
  ('official_phone', '"+91 94311 00199 / 06432-232199"'::jsonb),
  ('official_email', '"office@deogharchamber.org"'::jsonb),
  ('office_hours', '"Mon – Sat: 10:30 AM – 6:30 PM (Sunday Closed)"'::jsonb),
  ('announcement_banner', '"Annual Membership Renewal Open for FY 2026–27 | GST & Municipal Trade License Helpdesk every Wednesday 3:00 PM – 5:30 PM at Chamber Bhawan."'::jsonb),
  ('address', '"Bum Bum Baba Kutia Road, House of Advocate Vijay Shanker Jha, Deoghar – 814112, Jharkhand"'::jsonb),
  ('affiliation_no', '"DAF-99"'::jsonb),
  ('affiliation_body', '"Affiliated to Federation of Jharkhand Chamber of Commerce & Industries (FJCCI), Ranchi"'::jsonb)
on conflict (key) do update set value = excluded.value, updated_at = now();

-- Leadership Placeholders
insert into public.leadership (name, role, message, photo_url, display_order) values
  (
    'Shri Rameshwar Prasad Barnwal',
    'President',
    'Deoghar is witnessing unprecedented commercial transformation fueled by pilgrimage tourism, AIIMS, airport connectivity, and MSME entrepreneurship. DCCI remains steadfast in representing every trader, retailer, hotelier, and industrialist before state and central authorities.',
    null,
    1
  ),
  (
    'Shri Vivek Kumar Keshri',
    'General Secretary',
    'Through transparent digital records, timely regulatory advisories, and structured dialogue with FJCCI Ranchi and district administration, our Secretariat ensures swift redressal of trade grievances and seamless member services.',
    null,
    2
  ),
  (
    'Shri Sanjay Kumar Tibrewal',
    'Treasurer',
    'Financial discipline and accountability form the bedrock of DCCI. We are upgrading our Chamber infrastructure and member welfare initiatives while keeping annual subscription processes simple and accessible for every business.',
    null,
    3
  );

-- Sample Notices (English & Hindi)
insert into public.notices (title, description, category, language, pdf_url, published_date, is_pinned) values
  (
    'Annual General Meeting (AGM) & Membership Renewal Notice FY 2026–27',
    'All Life, General, Corporate, Patron, and Affiliated members are hereby notified that annual subscription renewal for FY 2026–27 is open. Kindly clear dues before 31st March to retain voting rights.',
    'Notice',
    'en',
    'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    '2026-12-10',
    true
  ),
  (
    'देवघर व्यापार एवं उद्योग हित में नगर निगम ट्रेड लाइसेंस शुल्क सरलीकरण हेतु ज्ञापन',
    'देवघर चैम्बर ऑफ कॉमर्स एंड इंडस्ट्रीज द्वारा माननीय नगर आयुक्त एवं जिला प्रशासन को शहरी क्षेत्र के खुदरा व्यापारियों के ट्रेड लाइसेंस नवीनीकरण एवं होल्डिंग टैक्स विसंगतियों के समाधान हेतु विस्तृत ज्ञापन सौंपा गया।',
    'Memorandum',
    'hi',
    'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    '2026-12-04',
    true
  ),
  (
    'Joint Representation to JBVNL Regarding Uninterrupted Commercial Power Supply',
    'Formal letter submitted to the Superintending Engineer, JBVNL Deoghar Circle requesting dedicated feeder maintenance ahead of peak commercial and Shravani Mela season.',
    'Letter',
    'en',
    'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    '2026-11-22',
    false
  ),
  (
    'जीएसटी अनुपालन एवं इनपुट टैक्स क्रेडिट (ITC) कार्यशाला सूचना',
    'देवघर चैम्बर भवन में आगामी शनिवार को वाणिज्य कर विभाग एवं चार्टर्ड अकाउंटेंट्स के सहयोग से जीएसटी रिटर्न व ई-वे बिल पर निःशुल्क जागरूकता कार्यशाला का आयोजन किया जा रहा है।',
    'Event',
    'hi',
    'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    '2026-11-15',
    false
  ),
  (
    'DCCI Executive Committee Election Result Declaration (Term 2025–2027)',
    'Official certified notification of elected office bearers and executive committee members declared by the Election Officer at Chamber Office, Deoghar.',
    'Result',
    'en',
    'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    '2026-10-08',
    false
  );

-- Sample Members
insert into public.members (serial_no, name, firm_name, mobile, category, annual_fee_paid, joined_year) values
  (1, 'Shri Rameshwar Prasad Barnwal', 'Barnwal Hardware & Mill Stores', '9431145101', 'Life', true, 2004),
  (2, 'Shri Vivek Kumar Keshri', 'Keshri Agro & Food Products', '9431382210', 'Life', true, 2009),
  (3, 'Shri Sanjay Kumar Tibrewal', 'Tibrewal Textiles & Emporium', '9835167420', 'Patron', true, 2002),
  (4, 'Shri Manoj Kumar Sultania', 'Baba Baidyanath Marble & Granite', '9934128905', 'Corporate', true, 2014),
  (5, 'Smt. Anjali Kumari Sinha', 'Deoghar Heritage Inn & Hospitality', '9199450312', 'Corporate', true, 2018),
  (6, 'Shri Pradeep Kumar Modi', 'Modi Electricals & Cables', '9431590814', 'General', true, 2019),
  (7, 'Shri Rajesh Kumar Jaiswal', 'Shree Ganesh Pharmaceuticals', '9835521044', 'General', false, 2021),
  (8, 'Deoghar Jewellers Association', 'C/O Maa Kali Alankar Mandir', '9431177654', 'Affiliated', true, 2012),
  (9, 'Shri Pankaj Kumar Singhania', 'Santhal Pargana Cold Storage Pvt. Ltd.', '9431223344', 'Corporate', true, 2016),
  (10, 'Shri Arvind Kumar Jha', 'Vaidyanath Travels & Logistics', '9931088776', 'General', false, 2023);

-- Sample Grievances
insert into public.grievances (ticket_id, member_name, firm_name, mobile, email, subject, description, status, admin_notes) values
  (
    'DCCI-2026-1041',
    'Shri Pradeep Kumar Modi',
    'Modi Electricals & Cables',
    '9431590814',
    'modi.electricals@example.com',
    'Frequent voltage fluctuation in Tower Chowk commercial feeder',
    'Commercial establishments near Tower Chowk have been facing severe voltage drops between 6 PM and 10 PM affecting billing systems and equipment.',
    'In Review',
    'Forwarded to JBVNL Executive Engineer on 12 Dec 2026; joint inspection scheduled.'
  ),
  (
    'DCCI-2026-1038',
    'Shri Rajesh Kumar Jaiswal',
    'Shree Ganesh Pharmaceuticals',
    '9835521044',
    'ganesh.pharma@example.com',
    'Delay in Municipal Trade License online renewal portal',
    'Payment deducted twice on the municipal portal while renewing trade license for FY 2026-27.',
    'Resolved',
    'Coordinated with Deoghar Municipal Corporation IT cell; duplicate fee adjusted and certificate issued.'
  ),
  (
    'DCCI-2026-1045',
    'Shri Arvind Kumar Jha',
    'Vaidyanath Travels & Logistics',
    '9931088776',
    'vaidyanath.travels@example.com',
    'No-entry timing relaxation for commercial goods loading near Castairs Town',
    'Requesting DCCI intervention with Traffic DSP for 1-hour morning loading window for essential wholesale supplies.',
    'Pending',
    ''
  );

-- Sample Gallery Items
insert into public.gallery_items (title, category, media_url, media_type, event_date) values
  (
    'FJCCI Regional Conclave & Trade Dialogue at Deoghar',
    'Events',
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80',
    'image',
    '2026-11-28'
  ),
  (
    'DCCI Delegation Meeting with Deputy Commissioner on Industrial Corridor',
    'Delegations',
    'https://images.unsplash.com/photo-1577962917302-cd874c4e31d2?auto=format&fit=crop&w=1000&q=80',
    'image',
    '2026-11-12'
  ),
  (
    'MSME & GST Awareness Seminar for Santhal Pargana Traders',
    'Events',
    'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1000&q=80',
    'image',
    '2026-10-25'
  ),
  (
    'Dainik Press Coverage: Chamber Demands Improved Rail & Air Cargo Connectivity',
    'Press',
    'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1000&q=80',
    'image',
    '2026-10-14'
  ),
  (
    'DCCI Annual Business Excellence Awards Highlight Reel',
    'Video',
    'https://www.youtube.com/embed/dQw4w9WgXcQ',
    'video',
    '2026-09-30'
  );
