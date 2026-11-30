create function public.search_catalog(
 term text default '', kind text default '', platform text default '', cost text default '', ordering text default 'featured',
 page_num int default 1, creator text default '', item_slug text default '', license text default '', file_format text default '',
 min_price int default 0, max_price int default 100000000, min_rating int default 0
) returns table(id uuid, slug text,title text,description text,category text,software text[],tags text[],price_minor int,license_id text,
 cover text,preview text,publisher_id uuid,creator_name text,creator_slug text,is_demo boolean,rating numeric,review_count bigint,published_at timestamptz,formats text[],total bigint)
language sql stable security definer set search_path='' as $$
 with candidates as (
 select p.*, pp.display_name creator_name, pp.slug creator_slug,
 coalesce(rev.score,0) rating,rev.n review_count,coalesce(v.formats,'{}') formats,
 ts_rank(p.search_vector,websearch_to_tsquery('english',left(term,160))) relevance
 from public.products p join public.publisher_profiles pp on pp.id=p.publisher_id
 left join lateral(select round(avg(r.rating),1) score,count(*) n from public.reviews r where r.product_id=p.id) rev on true
 left join lateral(select array_agg(distinct av.format) formats from public.asset_variants av where av.product_id=p.id and av.publication_status='published' and av.validation_status='verified') v on true
 where p.status='published' and (kind='' or p.category=kind) and (platform='' or p.software @> array[platform])
 and (cost='' or cost='free' and p.price_minor=0 or cost='paid' and p.price_minor>0) and p.price_minor between min_price and max_price
 and (creator='' or pp.slug=creator) and (item_slug='' or p.slug=item_slug) and (license='' or p.license_id=license)
 and (min_rating=0 or rev.score>=min_rating) and (file_format='' or lower(file_format)=any(select lower(f) from unnest(v.formats) f))
 and (term='' or p.search_vector @@ websearch_to_tsquery('english',left(term,160)) or lower(term)=any(select lower(s) from unnest(p.tags||p.software||coalesce(v.formats,'{}')) s) or strpos(lower(pp.display_name),lower(term))>0)
 )
 select c.id,c.slug,c.title,c.description,c.category,c.software,c.tags,c.price_minor,c.license_id,c.cover,c.preview,c.publisher_id,c.creator_name,c.creator_slug,c.is_demo,c.rating,c.review_count,c.published_at,c.formats,count(*) over()
 from candidates c order by case when ordering='featured' then c.featured end desc,case when ordering='relevance' then relevance end desc,
 case when ordering='price-asc' then c.price_minor end asc,case when ordering='price-desc' then c.price_minor end desc,
 case when ordering='rating' then c.rating end desc,case when ordering='popular' then c.review_count end desc,
 c.published_at desc nulls last,c.id limit 24 offset (least(greatest(page_num,1),1000)-1)*24
$$;
revoke all on function public.search_catalog(text,text,text,text,text,int,text,text,text,text,int,int,int) from public;
grant execute on function public.search_catalog(text,text,text,text,text,int,text,text,text,text,int,int,int) to anon,authenticated;
create function public.review_listing(pid uuid, decision text, note text default '') returns void language plpgsql security definer set search_path='' as $$
declare item public.products; destination text;
begin
 select * into item from public.products where id=pid for update;
 if not found or auth.uid() is null then raise insufficient_privilege;end if;
 if decision='submit' and item.publisher_id=auth.uid() and public.has_role('publisher') and item.status in ('draft','rejected') then
  if not exists(select 1 from public.asset_variants where product_id=pid and validation_status='verified') then raise exception 'Upload a verified file first' using errcode='55000';end if; destination:='submitted';
 elsif public.is_staff() and item.publisher_id<>auth.uid() then
 destination:=case when decision='publish' and item.status in ('submitted','in_review') then 'published'
 when decision='reject' and item.status in ('submitted','in_review') and length(trim(note))>=4 then 'rejected'
 when decision='suspend' and item.status='published' and length(trim(note))>=4 then 'suspended'
 when decision='review' and item.status='submitted' then 'in_review' end;
 end if;
 if destination is null then raise insufficient_privilege;end if;
 update public.products set status=destination, feedback=left(note,2000),published_at=case when destination='published' then now() else published_at end,updated_at=now() where id=pid;
 insert into public.audit_logs(actor,action,subject,details) values(auth.uid(),destination,pid,left(note,2000));
 insert into public.notifications(user_id,body) values(item.publisher_id,item.title||' — '||destination);
end$$;
revoke all on function public.review_listing(uuid,text,text) from public,anon;
grant execute on function public.review_listing(uuid,text,text) to authenticated;
