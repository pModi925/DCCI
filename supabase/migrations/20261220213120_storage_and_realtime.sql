-- ============================================================================
-- Storage Buckets, Storage RLS Policies & Realtime Publication
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('dcci-pdfs', 'dcci-pdfs', true, 15728640, array['application/pdf']),
  ('dcci-gallery', 'dcci-gallery', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4'])
on conflict (id) do nothing;

-- Storage RLS for dcci-pdfs (SELECT + INSERT + UPDATE + DELETE)
drop policy if exists "Public can view dcci-pdfs" on storage.objects;
create policy "Public can view dcci-pdfs"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'dcci-pdfs');

drop policy if exists "Authenticated admins can upload dcci-pdfs" on storage.objects;
create policy "Authenticated admins can upload dcci-pdfs"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'dcci-pdfs' and (select auth.uid()) is not null);

drop policy if exists "Authenticated admins can update dcci-pdfs" on storage.objects;
create policy "Authenticated admins can update dcci-pdfs"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'dcci-pdfs' and (select auth.uid()) is not null)
  with check (bucket_id = 'dcci-pdfs' and (select auth.uid()) is not null);

drop policy if exists "Authenticated admins can delete dcci-pdfs" on storage.objects;
create policy "Authenticated admins can delete dcci-pdfs"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'dcci-pdfs' and (select auth.uid()) is not null);

-- Storage RLS for dcci-gallery (SELECT + INSERT + UPDATE + DELETE)
drop policy if exists "Public can view dcci-gallery" on storage.objects;
create policy "Public can view dcci-gallery"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'dcci-gallery');

drop policy if exists "Authenticated admins can upload dcci-gallery" on storage.objects;
create policy "Authenticated admins can upload dcci-gallery"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'dcci-gallery' and (select auth.uid()) is not null);

drop policy if exists "Authenticated admins can update dcci-gallery" on storage.objects;
create policy "Authenticated admins can update dcci-gallery"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'dcci-gallery' and (select auth.uid()) is not null)
  with check (bucket_id = 'dcci-gallery' and (select auth.uid()) is not null);

drop policy if exists "Authenticated admins can delete dcci-gallery" on storage.objects;
create policy "Authenticated admins can delete dcci-gallery"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'dcci-gallery' and (select auth.uid()) is not null);

-- Enable Supabase Realtime Postgres Changes on DCCI tables
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'site_settings',
    'notices',
    'members',
    'grievances',
    'gallery_items',
    'leadership'
  ]
  loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = tbl
    ) then
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    end if;
  end loop;
end $$;
