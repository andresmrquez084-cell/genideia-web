-- Visitas de genideiacompany.com. Solo agrega: no toca ninguna tabla del CRM.
-- La web puede escribir únicamente a través de web_registrar; leer, solo los administradores del CRM.
-- No se guarda IP, navegador ni nada que identifique a la persona.
create table if not exists public.web_visitas (
  id bigint generated always as identity primary key,
  creado_en timestamptz not null default now(),
  evento text not null check (evento in ('visita','area','prueba','whatsapp','error')),
  pagina text not null check (length(pagina) <= 120),
  area text check (length(area) <= 40),
  campana text check (length(campana) <= 40),
  celular boolean not null default false
);
create index if not exists web_visitas_creado on public.web_visitas (creado_en desc);
alter table public.web_visitas enable row level security;
revoke all on public.web_visitas from public, anon, authenticated;
grant select on public.web_visitas to authenticated;
drop policy if exists web_visitas_admin on public.web_visitas;
create policy web_visitas_admin on public.web_visitas for select to authenticated using (public.crm_is_admin());

-- Lo que no tiene la forma esperada se descarta en silencio. Tope de 300 por minuto para que nadie llene la base.
create or replace function public.web_registrar(p_evento text, p_pagina text, p_area text default null, p_campana text default null, p_celular boolean default false)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_evento is null or p_evento not in ('visita','area','prueba','whatsapp','error') then return; end if;
  if p_pagina is null or length(p_pagina) > 120 or p_pagina !~ '^/[A-Za-z0-9/_.%-]*$' then return; end if;
  if p_area is not null and p_area !~ '^[a-z0-9-]{1,40}$' then return; end if;
  if p_campana is not null and p_campana !~ '^[a-z0-9-]{1,40}$' then return; end if;
  if (select count(*) from (select 1 from public.web_visitas where creado_en > now() - interval '1 minute' limit 300) x) >= 300 then return; end if;
  insert into public.web_visitas (evento, pagina, area, campana, celular) values (p_evento, p_pagina, p_area, p_campana, coalesce(p_celular, false));
end $$;
revoke execute on function public.web_registrar(text, text, text, text, boolean) from public;
grant execute on function public.web_registrar(text, text, text, text, boolean) to anon, authenticated;

-- Resumen para la pestaña Web del CRM. Corre con los permisos de quien consulta: sin ser administrador devuelve todo vacío.
create or replace function public.web_resumen(p_dias int default 30)
returns jsonb language sql stable security invoker set search_path = '' as $$
  with v as (select * from public.web_visitas where creado_en > now() - make_interval(days => least(greatest(coalesce(p_dias, 30), 1), 365))),
  cuenta as (
    select 'paginas' as g, pagina as k, null::text as k2, evento, celular from v where evento <> 'error'
    union all select 'campanas', coalesce(campana, ''), null, evento, celular from v where evento <> 'error'
    union all select 'areas', pagina, area, evento, celular from v where evento = 'area'
    union all select 'errores', pagina, null, evento, celular from v where evento = 'error'
    union all select 'total', '', null, evento, celular from v where evento <> 'error'
  ),
  filas as (
    select g, k, k2, count(*) filter (where evento = 'visita') as visitas, count(*) filter (where evento = 'visita' and celular) as celular,
      count(*) filter (where evento = 'area') as areas, count(*) filter (where evento = 'prueba') as pruebas,
      count(*) filter (where evento = 'whatsapp') as whatsapp, count(*) as n
    from cuenta group by g, k, k2
  ),
  orden as (select *, row_number() over (partition by g order by n desc, k) as r from filas)
  select coalesce(jsonb_object_agg(g, l), '{}'::jsonb) from (select g, jsonb_agg(to_jsonb(orden) - 'g' - 'r' order by r) as l from orden where r <= 60 group by g) t
$$;
revoke execute on function public.web_resumen(int) from public, anon;
grant execute on function public.web_resumen(int) to authenticated;
