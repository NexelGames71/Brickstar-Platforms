-- All application writes run through permission-checked functions or owner-only policies.
create table public.profiles (
 id uuid primary key references auth.users on delete cascade,
 display_name text not null default 'Creator' check(length(display_name) between 2 and 80),
 email_updates boolean not null default false, created_at timestamptz not null default now()
);
create table public.user_roles (
 user_id uuid references auth.users on delete cascade, role text check(role in ('publisher','moderator','administrator','super_administrator')),
 primary key(user_id,role)
);
create function public.has_role(required text) returns boolean language sql stable security definer
 set search_path='' as $$select exists(select 1 from public.user_roles where user_id=auth.uid() and role=required)$$;
create function public.is_staff() returns boolean language sql stable set search_path='' as
 $$select public.has_role('moderator') or public.has_role('administrator') or public.has_role('super_administrator')$$;
create function public.init_profile() returns trigger language plpgsql security definer set search_path='' as $$
 begin insert into public.profiles(id) values(new.id) on conflict do nothing; return new; end $$;
create trigger provision_profile after insert on auth.users for each row execute function public.init_profile();
insert into public.profiles(id) select id from auth.users on conflict do nothing;
create table public.publisher_profiles(
 id uuid primary key references auth.users on delete restrict, slug text unique not null check(slug ~ '^[a-z0-9][a-z0-9-]{1,49}$'),
 display_name text not null check(length(display_name) between 2 and 80), biography text not null check(length(biography) <= 2000),
 status text not null default 'submitted' check(status in ('submitted','approved','rejected')), created_at timestamptz not null default now()
);
create table public.categories(name text primary key);
insert into public.categories values ('3D Models'),('Characters'),('Vehicles'),('Environments'),('Architecture'),('Props'),('Materials'),('Textures'),('Decals'),('Animations'),('Motion Capture'),('Audio'),('Sound Effects'),('Music'),('VFX'),('Shaders'),('Tools'),('Plugins'),('Scripts'),('UI Assets'),('Templates'),('Complete Projects');
create table public.software_platforms(name text primary key);
insert into public.software_platforms values ('Luma Engine'),('Unity'),('Unreal Engine'),('Blender'),('Godot'),('Maya'),('3ds Max'),('Cinema 4D'),('Houdini'),('Other Software');
create table public.licenses(id text primary key, title text not null, terms text not null);
insert into public.licenses values ('standard','Standard Commercial','Proposed standard commercial terms. Legal review required before public launch.'),('extended','Extended Commercial','Proposed extended commercial terms. Legal review required before public launch.'),('editorial','Editorial','Proposed editorial terms. Legal review required before public launch.'),('custom','Custom','Custom usage requires a separate agreement.');
create table public.products(
 id uuid primary key default gen_random_uuid(), publisher_id uuid not null references public.publisher_profiles(id), slug text unique not null,
 title text not null check(length(title) between 2 and 120), description text not null check(length(description) between 10 and 10000),
 category text not null references public.categories, tags text[] not null default '{}', software text[] not null default '{}',
 price_minor integer not null check(price_minor between 0 and 100000000), license_id text not null references public.licenses,
 cover text check(cover ~ '^/art/[a-z0-9_-]+\.(webp|jpg|png)$'), preview text check(preview ~ '^/previews/[a-z0-9_-]+\.glb$'),
 status text not null default 'draft' check(status in ('draft','submitted','in_review','approved','published','rejected','suspended','archived')),
 feedback text, is_demo boolean not null default false, featured boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), published_at timestamptz,
 search_vector tsvector generated always as (setweight(to_tsvector('english',title),'A') || to_tsvector('english',description||' '||category)) stored
);
create index products_search on public.products using gin(search_vector);
create index products_software on public.products using gin(software);
create index products_tags on public.products using gin(tags);
create index products_published on public.products(published_at desc,id) where status='published';
create index products_publisher on public.products(publisher_id,status);
create table public.orders(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users, total_minor int not null check(total_minor>=0), currency text not null default 'USD', status text not null default 'complete',created_at timestamptz not null default now());
create table public.order_items(order_id uuid references public.orders,product_id uuid references public.products,price_minor int not null check(price_minor>=0),primary key(order_id,product_id));
create table public.entitlements(user_id uuid references auth.users,product_id uuid references public.products,order_id uuid not null references public.orders,license_id text not null references public.licenses,license_snapshot jsonb not null,status text not null default 'active', acquired_at timestamptz not null default now(),primary key(user_id,product_id));
create function public.owns_product(pid uuid) returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from public.entitlements where user_id=auth.uid() and product_id=pid and status='active')$$;
create table public.cart_items(user_id uuid not null default auth.uid() references auth.users on delete cascade, product_id uuid references public.products,created_at timestamptz not null default now(),primary key(user_id,product_id));
create table public.wishlists(like public.cart_items including all);
alter table public.wishlists add foreign key(user_id) references auth.users on delete cascade, add foreign key(product_id) references public.products;
create table public.collections(id uuid primary key default gen_random_uuid(),user_id uuid not null default auth.uid() references auth.users on delete cascade,title text not null check(length(title) between 1 and 80),unique(user_id,title));
create table public.collection_items(collection_id uuid references public.collections on delete cascade,product_id uuid references public.products,primary key(collection_id,product_id));
create table public.publisher_follows(user_id uuid default auth.uid() references auth.users on delete cascade,publisher_id uuid references public.publisher_profiles,primary key(user_id,publisher_id));
create table public.reviews(user_id uuid default auth.uid() references auth.users on delete cascade,product_id uuid references public.products,rating int not null check(rating between 1 and 5),body text not null check(length(body) between 4 and 3000), response text check(length(response)<=3000),created_at timestamptz not null default now(),primary key(user_id,product_id));
create table public.reports(id uuid primary key default gen_random_uuid(),user_id uuid default auth.uid() references auth.users,product_id uuid not null references public.products,reason text not null check(length(reason) between 4 and 2000),created_at timestamptz not null default now(),unique(user_id,product_id));
create table public.notifications(id uuid primary key default gen_random_uuid(),user_id uuid references auth.users on delete cascade,body text not null,created_at timestamptz not null default now());
create table public.audit_logs(id bigint generated always as identity primary key,actor uuid references auth.users,action text not null,subject uuid not null,details text,created_at timestamptz not null default now());
create index entitlement_product on public.entitlements(product_id);
create index reviews_product on public.reviews(product_id);
create index orders_owner on public.orders(user_id,created_at desc);
do $$declare t text; begin foreach t in array array['profiles','user_roles','publisher_profiles','categories','software_platforms','licenses','products','orders','order_items','entitlements','cart_items','wishlists','collections','collection_items','publisher_follows','reviews','reports','notifications','audit_logs'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public, anon, authenticated',t);
 end loop; end$$;
grant select on public.products,public.categories,public.licenses,public.software_platforms,public.publisher_profiles,public.reviews to anon,authenticated;
create policy catalog_read on public.products for select using(status='published' or auth.uid()=publisher_id or public.is_staff() or public.owns_product(id));
create policy creators_read on public.publisher_profiles for select using(status='approved' or id=auth.uid() or public.is_staff());
create policy categories_read on public.categories for select using(true);
create policy software_read on public.software_platforms for select using(true);
create policy license_read on public.licenses for select using(true);
create policy reviews_read on public.reviews for select using(exists(select 1 from public.products p where p.id=product_id and p.status='published'));
grant select on public.profiles,public.user_roles,public.orders,public.order_items,public.entitlements,public.notifications,public.audit_logs,public.reports to authenticated;
grant update(display_name,email_updates) on public.profiles to authenticated;
create policy own_profile on public.profiles using(id=auth.uid());
create policy own_roles on public.user_roles for select using(user_id=auth.uid());
create policy own_orders on public.orders for select using(user_id=auth.uid() or public.is_staff());
create policy own_items on public.order_items for select using(exists(select 1 from public.orders o where o.id=order_id));
create policy own_entitlements on public.entitlements for select using(user_id=auth.uid() or public.is_staff());
create policy own_notifications on public.notifications for select using(user_id=auth.uid());
create policy staff_audit on public.audit_logs for select using(public.is_staff());
create policy staff_reports on public.reports for select using(user_id=auth.uid() or public.is_staff());
grant insert(product_id,reason) on public.reports to authenticated;
create policy report_insert on public.reports for insert with check(user_id=auth.uid());
do $$declare t text; begin foreach t in array array['cart_items','wishlists','collections','publisher_follows'] loop
 execute format('grant select,insert,delete on public.%I to authenticated',t);
 execute format('create policy personal on public.%I using(user_id=auth.uid()) with check(user_id=auth.uid())',t);
 end loop;end$$;
grant select,insert,delete on public.collection_items to authenticated;
create policy collection_owner on public.collection_items using(exists(select 1 from public.collections c where c.id=collection_id and c.user_id=auth.uid()));
grant insert(product_id,rating,body),update(rating,body) on public.reviews to authenticated;
create policy verified_review on public.reviews for insert with check(user_id=auth.uid() and public.owns_product(product_id));
create policy edit_review on public.reviews for update using(user_id=auth.uid() and public.owns_product(product_id));
create function public.claim_free(pid uuid) returns uuid language plpgsql security definer set search_path='' as $$
declare buyer uuid:=auth.uid(); item public.products; receipt uuid; terms public.licenses;
begin
 if buyer is null then raise insufficient_privilege; end if;
 perform pg_advisory_xact_lock(hashtextextended(buyer::text||pid::text,0));
 select order_id into receipt from public.entitlements where user_id=buyer and product_id=pid and status='active';
 if found then return receipt; end if;
 select * into item from public.products where id=pid and status='published' and price_minor=0 for share;
 if not found then raise exception 'Free claim unavailable' using errcode='22023'; end if;
 select * into strict terms from public.licenses where id=item.license_id;
 insert into public.orders(user_id,total_minor) values(buyer,0) returning id into receipt;
 insert into public.order_items values(receipt,pid,0);
 insert into public.entitlements(user_id,product_id,order_id,license_id,license_snapshot) values(buyer,pid,receipt,terms.id,to_jsonb(terms));
 delete from public.cart_items where user_id=buyer and product_id=pid;
 return receipt;
end $$;
create function public.apply_publisher(handle text,label text,bio text) returns void language plpgsql security definer set search_path='' as $$
begin if auth.uid() is null then raise insufficient_privilege; end if;
 insert into public.publisher_profiles(id,slug,display_name,biography) values(auth.uid(),handle,label,bio)
 on conflict(id) do update set slug=excluded.slug,display_name=excluded.display_name,biography=excluded.biography,status='submitted' where public.publisher_profiles.status='rejected';
end $$;
create function public.save_draft(pid uuid, name text, body text, kind text, platforms text[], keywords text[], amount int, license text) returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
 if not public.has_role('publisher') or not exists(select from public.publisher_profiles where id=auth.uid() and status='approved') then raise insufficient_privilege; end if;
 if cardinality(platforms) not between 1 and 10 or cardinality(keywords)>12 or exists(select from unnest(platforms) p where p not in(select s.name from public.software_platforms s)) or exists(select from unnest(keywords) k where length(k)>40) then raise exception 'Invalid metadata' using errcode='22023';end if;
 if pid is null then
 insert into public.products(publisher_id,slug,title,description,category,software,tags,price_minor,license_id) values(auth.uid(),gen_random_uuid()::text,name,body,kind,platforms,keywords,amount,license) returning id into result;
 else update public.products set title=name,description=body,category=kind,software=platforms,tags=keywords,price_minor=amount,license_id=license,status='draft',updated_at=now() where id=pid and publisher_id=auth.uid() and status in ('draft','rejected') returning id into result;
 if not found then raise insufficient_privilege;end if;end if;return result;
end $$;
create function public.moderate_creator(target uuid,approve boolean,note text) returns void language plpgsql security definer set search_path='' as $$
begin if not public.is_staff() then raise insufficient_privilege;end if;
 update public.publisher_profiles set status=case when approve then 'approved' else 'rejected' end where id=target and status='submitted';if not found then raise exception 'Application unavailable' using errcode='22023';end if;
 if approve then insert into public.user_roles values(target,'publisher') on conflict do nothing;end if;
 insert into public.audit_logs(actor,action,subject,details) values(auth.uid(),case when approve then 'approve_creator' else 'reject_creator' end,target,left(note,2000));
 insert into public.notifications(user_id,body) values(target,case when approve then 'Your publisher application was approved.' else 'Your publisher application was declined. '||left(note,2000) end);
end $$;
-- All privileged functions declare their own search path and explicit execution grants.
revoke all on function public.init_profile(), public.claim_free(uuid), public.apply_publisher(text,text,text), public.save_draft(uuid,text,text,text,text[],text[],int,text), public.moderate_creator(uuid,boolean,text) from public,anon,authenticated;
grant execute on function public.claim_free(uuid), public.apply_publisher(text,text,text), public.save_draft(uuid,text,text,text,text[],text[],int,text), public.moderate_creator(uuid,boolean,text) to authenticated;

