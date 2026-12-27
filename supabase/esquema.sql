-- VulnES: una tabla y quién puede tocarla.
-- Se pega en el editor SQL de Supabase. Se puede repetir sin romper nada.

create table if not exists fichas (
  -- Datos oficiales: llegan de NVD y de CISA, y nadie los cambia
  cve_id        text primary key check (cve_id ~ '^CVE-[0-9]{4}-[0-9]{4,}$'),
  publicado     timestamptz not null,
  modificado    timestamptz not null,
  nota          numeric(3, 1) check (nota between 0 and 10),
  version_cvss  text,
  vector        text,
  gravedad      text check (gravedad in ('CRITICA', 'ALTA', 'MEDIA', 'BAJA')),
  explotacion   text not null default 'sin-datos'
                check (explotacion in ('activa', 'poc', 'ninguna', 'sin-datos')),
  kev_desde     date,
  kev_limite    date,
  productos     jsonb not null default '[]',
  original      text not null,

  -- Lo único que escribe el modelo
  titulo        text,
  resumen       text,
  que_hacer     jsonb not null default '[]',
  modelo        text,

  guardado      timestamptz not null default now(),

  -- Lo que ya se está usando va primero, aunque tenga peor nota
  prioridad     smallint generated always as
                (case explotacion when 'activa' then 3 when 'poc' then 2 else 1 end) stored,
  -- Un fallo vuelve a ser noticia el día que CISA lo marca
  noticia       timestamptz generated always as
                (greatest(publicado, kev_desde::timestamp at time zone 'UTC')) stored,
  -- Donde mira el buscador
  busca         text generated always as
                (cve_id || ' ' || coalesce(titulo, '') || ' ' || productos::text || ' ' || original) stored
);

create index if not exists fichas_orden   on fichas (prioridad desc, nota desc, publicado desc);
create index if not exists fichas_noticia on fichas (noticia desc);

-- Cualquiera puede leer. Escribir, solo el servidor con su clave de servicio.
alter table fichas enable row level security;
revoke all on fichas from anon, authenticated;
grant select on fichas to anon, authenticated;
drop policy if exists "leer es libre" on fichas;
create policy "leer es libre" on fichas for select to anon, authenticated using (true);
