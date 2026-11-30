-- Optional local catalog data. Run manually against a disposable Supabase project.
-- This transaction creates editorial listings only. It never grants download access,
-- creates fake asset variants, or marks an object as scanned.
begin;

do $$
declare
  creator constant uuid := '61f404de-24bf-4c81-b0f4-a8afa9c5d000';
  demo_email constant text := 'luma-lab@demo.invalid';
begin
  if exists(select 1 from auth.users where id=creator and email is distinct from demo_email) then
    raise exception 'Demo identity conflicts with an existing user';
  end if;
  insert into auth.users(id,email) values(creator,demo_email) on conflict(id) do nothing;
  insert into public.publisher_profiles(id,slug,display_name,biography,status)
    values(creator,'luma-lab','Luma Lab','Fictional studio behind the local marketplace demonstration catalog.','approved')
    on conflict(id) do nothing;
  if not exists(select from public.publisher_profiles where id=creator and slug='luma-lab' and status='approved') then
    raise exception 'Demo creator conflicts with an existing publisher';
  end if;
end $$;

insert into public.products
  (id,publisher_id,slug,title,description,category,tags,software,price_minor,license_id,cover,preview,
   status,is_demo,featured,published_at)
select fixture.id::uuid, '61f404de-24bf-4c81-b0f4-a8afa9c5d000'::uuid,
  fixture.slug,fixture.title,fixture.description,fixture.category,fixture.tags,fixture.software,
  0,'standard',fixture.cover,fixture.preview,'published',true,true,fixture.published_at::timestamptz
from (values
  ('61f404de-24bf-4c81-b0f4-a8afa9c5d001','wayfinder-scout','Wayfinder Scout',
   'Local demonstration. A four-legged survey drone and a field relay, modeled as named low-poly objects in one untextured OBJ. The cover portrays a concept finish. The interactive Orbital Relay is a separate animated design study. This catalog fixture has no attached delivery file.',
   '3D Models',array['robot','drone','hard surface','OBJ'],array['Blender','Maya'],'/art/objects.webp','/previews/orbital-relay.glb','2026-01-04 12:00:00+00'),
  ('61f404de-24bf-4c81-b0f4-a8afa9c5d002','verdant-passage','Verdant Passage',
   'Local demonstration. Three segmented stone arches form a modular arcade, with a ruined final span. The sample is a meter-scale, Y-up OBJ blockout. Vegetation and water appear in the concept cover only. This catalog fixture has no attached delivery file.',
   'Environments',array['ruins','architecture','stone','OBJ'],array['Blender','Maya'],'/art/environments.webp',null,'2026-01-03 12:00:00+00'),
  ('61f404de-24bf-4c81-b0f4-a8afa9c5d003','glacial-matter','Glacial Matter',
   'Local demonstration. Four cool-toned PBR material presets, each assigned to a sphere in one self-contained glTF scene. The swatches use base color, roughness and metallic factors. The editorial cover illustrates the palette. This catalog fixture has no attached delivery file.',
   'Materials',array['PBR','swatches','glTF'],array['Blender','Godot'],'/art/materials.webp',null,'2026-01-02 12:00:00+00'),
  ('61f404de-24bf-4c81-b0f4-a8afa9c5d004','pulse-circuit','Pulse Circuit',
   'Local demonstration. A four-second stereo synth phrase at 120 BPM with a soft kick and alternating plucked notes. The generated 44.1 kHz, 16-bit PCM WAV contains two bars in 4/4. The cover is a concept illustration. This catalog fixture has no attached delivery file.',
   'Audio',array['synth','loop','120 BPM','WAV'],array['Godot','Unity'],'/art/sound.webp',null,'2026-01-01 12:00:00+00')
) as fixture(id,slug,title,description,category,tags,software,cover,preview,published_at)
on conflict(id) do nothing;

commit;

