-- Asset bytes never enter Postgres. A version is immutable once its upload is reserved.
create table public.asset_releases (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  author_id uuid not null references auth.users,
  version text not null check(length(trim(version)) between 1 and 64),
  notes text not null check(length(trim(notes)) between 4 and 3000),
  status text not null default 'draft' check(status in ('draft','submitted','published','rejected')),
  feedback text,
  created_at timestamptz not null default now(),
  submitted_at timestamptz,
  published_at timestamptz,
  unique(product_id,version)
);
create index release_queue on public.asset_releases(status,submitted_at);
alter table public.asset_releases enable row level security;
revoke all on public.asset_releases from public,anon,authenticated;
grant select on public.asset_releases to anon,authenticated;
grant all on public.asset_releases to service_role;
create policy release_public on public.asset_releases for select using (
  status='published' and exists(select 1 from public.products p where p.id=product_id and p.status='published'));
create policy release_owner on public.asset_releases for select to authenticated using (
  author_id=(select auth.uid()) or public.is_staff() or (status='published' and public.owns_product(product_id)));
create table public.asset_variants (
  id uuid primary key default gen_random_uuid(),
  release_id uuid references public.asset_releases(id),
  product_id uuid not null references public.products(id) on delete cascade,
  owner_id uuid not null references auth.users(id),
  file_name text not null check (length(file_name) between 3 and 160
    and file_name ~ '^[a-zA-Z0-9][a-zA-Z0-9 _().-]*[.][a-zA-Z0-9]+$' and position('..' in file_name) = 0),
  format text not null,
  version text not null check (length(trim(version)) between 1 and 64),
  size_bytes bigint not null check (size_bytes between 1 and 134217728),
  sha256 text not null check (sha256 ~ '^[0-9a-f]{64}$'),
  software jsonb not null check (jsonb_typeof(software) = 'array' and jsonb_array_length(software) between 1 and 16 and octet_length(software::text) <= 8000),
  dependencies text[] not null default '{}',
  validation_status text not null default 'awaiting_upload' check (validation_status in ('awaiting_upload','quarantined','verified','rejected','cancelled')),
  publication_status text not null default 'private' check (publication_status in ('private','published')),
  created_at timestamptz not null default now(),
  verified_at timestamptz
);
create index asset_variants_product on public.asset_variants(product_id,publication_status);
create index asset_variants_release on public.asset_variants(release_id) where release_id is not null;
create index asset_variants_owner on public.asset_variants(owner_id,created_at);
create table public.upload_sessions (
  id uuid primary key references public.asset_variants(id) on delete cascade,
  owner_id uuid not null references auth.users(id),
  object_key text unique not null,
  multipart_id text,
  state text not null default 'reserved' check (state in ('reserved','uploading','finishing','cancelling','cancelled','completed')),
  expires_at timestamptz not null default now() + interval '24 hours',
  created_at timestamptz not null default now()
);
create index upload_sessions_expiry on public.upload_sessions(expires_at) where state not in ('completed','cancelled');
create table public.asset_processing_jobs (
  id uuid primary key references public.asset_variants(id) on delete cascade,
  job_type text not null default 'verify_asset',
  state text not null default 'pending' check (state in ('pending','processing','complete','rejected','failed')),
  progress integer not null default 0 check (progress between 0 and 100),
  attempts integer not null default 0,
  generation integer not null default 0,
  error_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index asset_jobs_pending on public.asset_processing_jobs(created_at) where state in ('pending','processing');
create table public.download_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  variant_id uuid not null references public.asset_variants(id),
  created_at timestamptz not null default now()
);
create index download_events_user_time on public.download_events(user_id,created_at desc);
create index download_events_variant on public.download_events(variant_id);
alter table public.asset_variants enable row level security;
alter table public.upload_sessions enable row level security;
alter table public.asset_processing_jobs enable row level security;
alter table public.download_events enable row level security;
revoke all on public.asset_variants,public.upload_sessions,public.asset_processing_jobs,public.download_events from public,anon,authenticated;
grant select on public.asset_variants to anon,authenticated;
grant select on public.upload_sessions,public.asset_processing_jobs,public.download_events to authenticated;
grant all on public.asset_variants,public.upload_sessions,public.asset_processing_jobs,public.download_events to service_role;
create policy asset_public on public.asset_variants for select using (
  validation_status='verified' and publication_status='published' and exists
  (select 1 from public.products p where p.id=product_id and p.status='published'));
create policy asset_owned on public.asset_variants for select to authenticated using (
  owner_id=(select auth.uid()) or public.is_staff() or
  (validation_status='verified' and publication_status='published' and exists
  (select 1 from public.entitlements e where e.product_id=asset_variants.product_id and e.user_id=(select auth.uid()) and e.status='active')));
create policy session_owned on public.upload_sessions for select to authenticated using(owner_id=(select auth.uid()));
create policy job_visible on public.asset_processing_jobs for select to authenticated using (
  public.is_staff() or exists(select 1 from public.asset_variants v where v.id=asset_processing_jobs.id and v.owner_id=(select auth.uid())));
create policy download_owned on public.download_events for select to authenticated using(user_id=(select auth.uid()));

create function public.reserve_asset(p_product uuid,p_name text,p_size bigint,p_hash text,p_version text,p_software jsonb,p_dependencies text[],p_release uuid default null)
returns uuid language plpgsql security definer set search_path='' as $$
declare
  uid uuid := auth.uid();
  vid uuid := gen_random_uuid();
  fmt text := lower(substring(p_name from '[.]([a-zA-Z0-9]+)$'));
  used_bytes bigint;
  active_count integer;
begin
  if uid is null or not public.has_role('publisher') or not exists(select 1 from public.publisher_profiles where id=uid and status='approved') or not exists(select 1 from public.products where id=p_product and publisher_id=uid and ((p_release is null and status in ('draft','rejected')) or (p_release is not null and status='published')) for update)
    then raise exception 'Draft owner required' using errcode='42501'; end if;
  if p_release is not null and not exists(select 1 from public.asset_releases where id=p_release and product_id=p_product
       and author_id=uid and version=p_version and status in ('draft','rejected') for update)
    then raise exception 'Release unavailable' using errcode='42501'; end if;
  if fmt is null or fmt <> all(array['fbx','obj','glb','gltf','usd','usda','usdc','usdz','dae','lumapack','blend','unitypackage','zip','png','jpg','jpeg','tga','tif','tiff','exr','hdr','dds','ktx2','bvh','wav','mp3','ogg','flac','gd','lua','js','ts','cs','py','uasset'])
    or cardinality(p_dependencies)>20 or octet_length(p_dependencies::text)>3000
    then raise exception 'Invalid format or dependencies' using errcode='22023'; end if;
  if jsonb_typeof(p_software) is distinct from 'array' or jsonb_array_length(p_software) not between 1 and 16 then
    raise exception 'Invalid compatibility records' using errcode='22023'; end if;
  if exists(select 1 from jsonb_array_elements(p_software) item where
       jsonb_typeof(item->'name') is distinct from 'string' or length(trim(item->>'name')) not between 1 and 80
       or jsonb_typeof(item->'version') is distinct from 'string' or length(item->>'version')>80)
    or exists(select 1 from unnest(p_dependencies) dep where dep is null or length(trim(dep)) not between 1 and 120)
    then raise exception 'Invalid compatibility metadata' using errcode='22023'; end if;
  -- Serialize reservations even for two different draft products owned by this publisher.
  perform pg_advisory_xact_lock(hashtextextended(uid::text,13));
  select coalesce(sum(size_bytes),0),count(*) filter(where validation_status='awaiting_upload') into used_bytes,active_count
    from public.asset_variants where owner_id=uid and validation_status not in ('rejected','cancelled');
  if used_bytes+p_size>5368709120 or active_count>=12 or
    (select count(*) from public.upload_sessions where owner_id=uid and created_at>now()-interval '1 day')>=100 then
    raise exception 'Publisher upload quota exceeded' using errcode='54000'; end if;
  insert into public.asset_variants(id,release_id,product_id,owner_id,file_name,format,version,size_bytes,sha256,software,dependencies)
    values(vid,p_release,p_product,uid,p_name,fmt,p_version,p_size,p_hash,p_software,p_dependencies);
  insert into public.upload_sessions(id,owner_id,object_key) values(vid,uid,'originals/'||vid::text);
  return vid;
end $$;

-- All transitions are owner-scoped. Direct RPC callers can send bytes into quarantine
-- but only the isolated scanner worker can set verified or supply a deliverable.
create function public.transition_upload(p_id uuid,p_to text,p_multipart text default null)
returns void language plpgsql security definer set search_path='' as $$
declare s public.upload_sessions%rowtype;
begin
  select * into s from public.upload_sessions where id=p_id and owner_id=auth.uid() for update;
  if not found then raise exception 'Upload unavailable' using errcode='42501'; end if;
  if p_to=s.state and p_to in ('finishing','cancelling','completed','cancelled') then return; end if;
  if p_to='uploading' and s.state='reserved' and length(p_multipart) between 1 and 2048 and s.expires_at>now() then
    update public.upload_sessions set state=p_to,multipart_id=p_multipart where id=p_id;
  elsif p_to='finishing' and s.state='uploading' and s.expires_at>now() then
    update public.upload_sessions set state=p_to where id=p_id;
  elsif p_to='completed' and s.state='finishing' then
    update public.upload_sessions set state=p_to where id=p_id;
    update public.asset_variants set validation_status='quarantined' where id=p_id;
    insert into public.asset_processing_jobs(id) values(p_id) on conflict do nothing;
  elsif p_to='cancelling' and s.state in ('reserved','uploading') then
    update public.upload_sessions set state=p_to where id=p_id;
  elsif p_to='cancelled' and s.state='cancelling' then
    update public.upload_sessions set state=p_to where id=p_id;
    update public.asset_variants set validation_status='cancelled' where id=p_id;
  else raise exception 'Upload state conflict' using errcode='55000'; end if;
end $$;

create function public.authorize_asset_download(p_id uuid)
returns text language plpgsql security definer set search_path='' as $$
declare filename text;
begin
  select v.file_name into filename from public.asset_variants v
    join public.products p on p.id=v.product_id
    join public.entitlements e on e.product_id=p.id and e.user_id=auth.uid() and e.status='active'
    where v.id=p_id and v.validation_status='verified' and v.publication_status='published' and p.status<>'suspended';
  if filename is null then raise exception 'Download unavailable' using errcode='42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,15));
  if (select count(*) from public.download_events where user_id=auth.uid() and created_at>now()-interval '1 minute')>=30
    then raise exception 'Download limit exceeded' using errcode='54000'; end if;
  insert into public.download_events(user_id,variant_id) values(auth.uid(),p_id);
  return filename;
end $$;

create function public.publish_verified_assets() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if new.status='published' and old.status is distinct from new.status then
    if not exists(select 1 from public.asset_variants where product_id=new.id and release_id is null and validation_status='verified')
      or exists(select 1 from public.asset_variants where product_id=new.id and release_id is null and validation_status in ('awaiting_upload','quarantined'))
      then raise exception 'A verified delivery file is required and pending files must be resolved' using errcode='55000'; end if;
    update public.asset_variants set publication_status='published' where product_id=new.id and release_id is null and validation_status='verified';
  end if;
  return new;
end $$;
create trigger release_files before update of status on public.products for each row execute function public.publish_verified_assets();
revoke all on function public.publish_verified_assets(),public.reserve_asset(uuid,text,bigint,text,text,jsonb,text[],uuid),public.transition_upload(uuid,text,text),public.authorize_asset_download(uuid) from public,anon,authenticated;
grant execute on function public.reserve_asset(uuid,text,bigint,text,text,jsonb,text[],uuid),public.transition_upload(uuid,text,text),public.authorize_asset_download(uuid) to authenticated;

create function public.finish_asset_check(p_id uuid,p_result text,p_reason text,p_attempt integer,p_generation integer default 0)
returns void language plpgsql security definer set search_path='' as $$
begin
  if p_result not in ('complete','rejected','failed') then raise exception 'Invalid check result'; end if;
  update public.asset_processing_jobs set state=p_result,progress=100,attempts=p_attempt,
    error_code=p_reason,updated_at=now() where id=p_id and generation=p_generation and state in ('pending','processing');
  if found and p_result in ('complete','rejected') then
    update public.asset_variants set validation_status=case when p_result='complete' then 'verified' else 'rejected' end,
      verified_at=case when p_result='complete' then now() end where id=p_id and validation_status='quarantined';
  end if;
end $$;
create function public.expire_upload(p_id uuid)
returns void language plpgsql security definer set search_path='' as $$
begin
  update public.upload_sessions set state='cancelled' where id=p_id and expires_at<=now() and state not in ('completed','cancelled');
  if found then update public.asset_variants set validation_status='cancelled' where id=p_id and validation_status='awaiting_upload'; end if;
end $$;
revoke all on function public.expire_upload(uuid), public.finish_asset_check(uuid,text,text,integer,integer) from public,anon,authenticated;
grant execute on function public.expire_upload(uuid), public.finish_asset_check(uuid,text,text,integer,integer) to service_role;

create function public.retry_asset_check(p_id uuid)
returns void language plpgsql security definer set search_path='' as $$
begin
  if not public.is_staff() then raise exception 'Reviewer required' using errcode='42501'; end if;
  update public.asset_processing_jobs j set state='pending',progress=0,attempts=0,generation=generation+1,error_code=null,updated_at=now()
    where j.id=p_id and state='failed' and exists(select 1 from public.asset_variants v where v.id=j.id and v.validation_status='quarantined');
  if not found then raise exception 'Only dependency failures can be retried' using errcode='55000'; end if;
  insert into public.audit_logs(actor,action,subject) values(auth.uid(),'retry_asset_check',p_id);
end $$;
create function public.storage_overview() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
  if not public.is_staff() then raise exception 'Reviewer required' using errcode='42501'; end if;
  return (select jsonb_build_object(
    'reserved_bytes',coalesce(sum(size_bytes) filter(where validation_status in ('awaiting_upload','quarantined','verified')),0),
    'verified_bytes',coalesce(sum(size_bytes) filter(where validation_status='verified'),0),
    'quarantined_files',count(*) filter(where validation_status='quarantined'),
    'failed_jobs',(select count(*) from public.asset_processing_jobs where state='failed')
    ) from public.asset_variants);
end $$;
revoke all on function public.retry_asset_check(uuid),public.storage_overview() from public,anon,authenticated;
grant execute on function public.retry_asset_check(uuid),public.storage_overview() to authenticated;

create function public.save_asset_release(p_product uuid,p_version text,p_notes text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if not public.has_role('publisher') or not exists(select 1 from public.products p join public.publisher_profiles c on c.id=p.publisher_id
     where p.id=p_product and c.id=auth.uid() and c.status='approved' and p.status='published' for update of p)
    then raise exception 'Published listing owner required' using errcode='42501'; end if;
  if exists(select 1 from public.asset_variants where product_id=p_product and release_id is null and version=trim(p_version) and publication_status='published') then
    raise exception 'This version has already shipped' using errcode='55000'; end if;
  insert into public.asset_releases(product_id,author_id,version,notes) values(p_product,auth.uid(),trim(p_version),trim(p_notes))
    on conflict(product_id,version) do update set notes=excluded.notes,status='draft'
    where asset_releases.status in ('draft','rejected') returning id into result;
  if result is null then raise exception 'Version already submitted or published' using errcode='55000'; end if;
  return result;
end $$;
create function public.review_asset_release(p_id uuid,p_action text,p_feedback text default null)
returns void language plpgsql security definer set search_path='' as $$
declare release public.asset_releases%rowtype;
begin
  select r.* into release from public.asset_releases r join public.products p on p.id=r.product_id
    where r.id=p_id and p.status='published' for update of p,r;
  if not found then raise exception 'Release unavailable' using errcode='42501'; end if;
  if p_action='submit' then
    if release.author_id<>auth.uid() or not public.has_role('publisher') or not exists(select from public.publisher_profiles where id=auth.uid() and status='approved')
      then raise exception 'Publisher required' using errcode='42501'; end if;
    if release.status not in ('draft','rejected') then raise exception 'Release unavailable' using errcode='55000'; end if;
  elsif p_action in ('approve','reject') then
    if not public.is_staff() then raise exception 'Reviewer required' using errcode='42501'; end if;
    if release.status<>'submitted' then raise exception 'Review unavailable' using errcode='55000'; end if;
  else raise exception 'Invalid action' using errcode='22023'; end if;
  if p_action in ('approve','submit') then
    if not exists(select 1 from public.asset_variants where release_id=p_id and validation_status='verified')
      or exists(select 1 from public.asset_variants where release_id=p_id and validation_status in ('quarantined','awaiting_upload')) then
      raise exception 'Release requires verified files' using errcode='55000'; end if;
  end if;
  if p_action='submit' then update public.asset_releases set status='submitted',submitted_at=now() where id=p_id;
  elsif p_action='reject' then
    if length(trim(coalesce(p_feedback,''))) not between 4 and 2000 then raise exception 'Feedback required' using errcode='22023'; end if;
    update public.asset_releases set status='rejected',feedback=p_feedback where id=p_id;
  else
    update public.asset_releases set status='published',published_at=now(),feedback=null where id=p_id;
    update public.asset_variants set publication_status='published' where release_id=p_id and validation_status='verified';
  end if;
  insert into public.audit_logs(actor,action,subject,details) values(auth.uid(),p_action||'_release',p_id,left(p_feedback,2000));
end $$;
revoke all on function public.save_asset_release(uuid,text,text),public.review_asset_release(uuid,text,text) from public,anon,authenticated;
grant execute on function public.save_asset_release(uuid,text,text),public.review_asset_release(uuid,text,text) to authenticated;

