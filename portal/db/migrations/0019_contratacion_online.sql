-- 0019 · Contratación online de planes de servicios jurídicos (primero, «Defensa al Propietario»).
--
-- Recorrido: la web guarda la contratación ANTES de pagar (datos mínimos, versión de las condiciones aceptadas,
-- casillas y su hora), abre Stripe Checkout y solo la da de alta cuando llega el aviso firmado de Stripe
-- (webhook) con el pago confirmado. El alta crea o reutiliza la ficha del cliente, le abre una solicitud del tipo
-- «defensa-propietario» ya enviada (con su lista de documentación del portal), la asigna al responsable
-- configurado y, si el cliente aún no tiene contraseña, le prepara una invitación al área de clientes.
--
-- Solo el proceso de pagos (app.proceso = 'pagos', fijado por el servidor) puede llamar a estas funciones.
-- Los reintentos de Stripe no duplican nada: cada evento se registra una vez y el alta es única por sesión.

create sequence portal.seq_contratacion;

create table portal.contrataciones (
  id uuid primary key default gen_random_uuid(),
  referencia text not null unique default ('CON-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('portal.seq_contratacion')::text, 5, '0')),
  producto text not null check (producto ~ '^[a-z0-9-]{3,60}$'),
  modo text not null check (modo in ('pruebas', 'real')),
  estado text not null default 'iniciada' check (estado in ('iniciada', 'confirmada', 'caducada')),
  nombre text not null check (length(nombre) between 2 and 120),
  email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 254),
  telefono text check (telefono ~ '^\+?[0-9 ]{9,20}$'),
  localidad_vivienda text not null check (length(localidad_vivienda) between 2 and 120),
  situacion text not null check (situacion in ('por_alquilar', 'alquilada')),
  importe_mensual_cent int not null check (importe_mensual_cent > 0),
  importe_anual_cent int not null check (importe_anual_cent > 0),
  meses int not null check (meses between 1 and 36),
  condiciones_version text not null check (length(condiciones_version) between 3 and 60),
  condiciones_aceptadas_at timestamptz not null,
  privacidad_aceptada_at timestamptz not null,
  -- Solicitud expresa de que el servicio empiece durante el plazo de desistimiento (casilla separada, sin premarcar)
  inicio_inmediato boolean not null,
  stripe_sesion text unique check (stripe_sesion ~ '^cs_(test|live)_[A-Za-z0-9]+$'),
  stripe_cliente text check (stripe_cliente ~ '^cus_[A-Za-z0-9]+$'),
  stripe_suscripcion text check (stripe_suscripcion ~ '^sub_[A-Za-z0-9]+$'),
  importe_cobrado_cent int,
  cliente_id uuid references identidad."user"(id) on delete restrict,
  solicitud_id uuid references portal.solicitudes(id) on delete restrict,
  created_at timestamptz not null default now(),
  confirmada_at timestamptz,
  caducada_at timestamptz
);
create index contrataciones_estado on portal.contrataciones (estado, created_at);
alter table portal.contrataciones enable row level security;
-- El personal ve las contrataciones de los asuntos que ve (o todas, el administrador). Nadie escribe directamente.
create policy leer on portal.contrataciones for select to portal_app
  using (portal.es_global() or (solicitud_id is not null and portal.personal_ve(solicitud_id)));
grant select on portal.contrataciones to portal_app;

-- Eventos de Stripe ya procesados: un reintento del mismo evento no vuelve a ejecutarse.
create table portal.pagos_eventos (
  id text primary key check (id ~ '^evt_[A-Za-z0-9]+$'),
  tipo text not null check (length(tipo) <= 80),
  recibido_at timestamptz not null default now()
);
alter table portal.pagos_eventos enable row level security;   -- sin políticas: solo por funciones

create function portal.es_proceso_pagos() returns boolean language sql stable as $$
  select coalesce(current_setting('app.proceso', true) = 'pagos', false)
$$;

-- ── Tipo de asunto y documentación que se pide en el portal ───────────────────────────
-- Inactivo a propósito: no aparece en la lista que ven los clientes al crear una solicitud. Solo lo usa el alta pagada.
insert into portal.tipos_asunto (id, nombre, descripcion, area, orden, activo) values
  ('defensa-propietario', 'Defensa al Propietario (plan anual)',
   'Plan anual: contrato de alquiler preparado o revisado por un abogado y reclamación extrajudicial si hay un impago posterior al alta.',
   'civil', 60, false);

create function pg_temp.plantilla(tipo text, nombre text, items jsonb) returns void language plpgsql as $$
declare pid uuid; it jsonb; n int := 0;
begin
  insert into portal.plantillas (tipo_asunto_id, nombre) values (tipo, nombre) returning id into pid;
  for it in select * from jsonb_array_elements(items) loop
    n := n + 10;
    insert into portal.plantilla_items (plantilla_id, titulo, explicacion, ejemplo, obligatorio, multiple, orden)
    values (pid, it->>'t', it->>'e', it->>'x', coalesce((it->>'o')::boolean, true), coalesce((it->>'m')::boolean, false), n);
  end loop;
end $$;

select pg_temp.plantilla('defensa-propietario', 'Defensa al Propietario', '[
  {"t":"Contrato de alquiler o borrador","e":"Si ya está firmado, lo revisamos. Si aún no lo has firmado, sube el borrador que tengas o indícanos en un mensaje que necesitas que lo preparemos desde cero.","x":"El contrato completo con sus anexos, en PDF o fotos legibles de todas las páginas."},
  {"t":"Escritura o nota simple de la vivienda","e":"Acredita que eres el propietario y nos da los datos registrales y la referencia catastral.","x":"La escritura de compra o herencia, o una nota simple reciente del Registro de la Propiedad."},
  {"t":"Tu DNI o NIE","e":"Lo necesitamos para identificarte como arrendador en el contrato y en cualquier reclamación.","x":"Las dos caras."},
  {"t":"Certificado de eficiencia energética","e":"Es obligatorio entregarlo al inquilino al alquilar la vivienda.","o":false},
  {"t":"Inventario y fotos del estado de la vivienda","e":"Sirven para comparar el estado de la vivienda al entregar y al recuperar las llaves.","x":"Fotos con fecha y una lista del mobiliario y los electrodomésticos.","o":false,"m":true},
  {"t":"Justificante del depósito de la fianza","e":"Si el contrato ya está firmado, el justificante del depósito de la fianza en la Generalitat.","o":false},
  {"t":"Datos del inquilino","e":"Si la vivienda ya está alquilada: su nombre y DNI o NIE tal como figuran en el contrato.","o":false}
]');

-- ── Funciones del proceso de pagos ────────────────────────────────────────────────────

-- Guarda la contratación antes de ir a pagar. Devuelve su id y referencia.
create function portal.contratacion_iniciar(d jsonb) returns table (id uuid, referencia text)
language plpgsql security definer set search_path = portal, pg_temp as $$
begin
  if not portal.es_proceso_pagos() then raise exception 'Sin permiso' using errcode = '42501'; end if;
  return query insert into portal.contrataciones as c (producto, modo, nombre, email, telefono, localidad_vivienda, situacion,
      importe_mensual_cent, importe_anual_cent, meses, condiciones_version, condiciones_aceptadas_at, privacidad_aceptada_at, inicio_inmediato)
    values (d->>'producto', d->>'modo', btrim(d->>'nombre'), lower(btrim(d->>'email')), nullif(btrim(coalesce(d->>'telefono', '')), ''),
      btrim(d->>'localidad'), d->>'situacion', (d->>'mensual')::int, (d->>'anual')::int, (d->>'meses')::int, d->>'version',
      now(), now(), coalesce((d->>'inicio_inmediato')::boolean, false))
    returning c.id, c.referencia;
end $$;

-- Asocia la sesión de Stripe Checkout creada para esa contratación (una sola vez).
create function portal.contratacion_sesion(p_id uuid, p_sesion text) returns void
language plpgsql security definer set search_path = portal, pg_temp as $$
begin
  if not portal.es_proceso_pagos() then raise exception 'Sin permiso' using errcode = '42501'; end if;
  update portal.contrataciones set stripe_sesion = p_sesion where id = p_id and stripe_sesion is null and estado = 'iniciada';
  if not found then raise exception 'Contratación no disponible'; end if;
end $$;

-- true si el evento es nuevo; false si ya se había recibido (reintento de Stripe).
create function portal.pago_evento_nuevo(p_evento text, p_tipo text) returns boolean
language plpgsql security definer set search_path = portal, pg_temp as $$
declare n int;
begin
  if not portal.es_proceso_pagos() then raise exception 'Sin permiso' using errcode = '42501'; end if;
  insert into portal.pagos_eventos (id, tipo) values (p_evento, left(p_tipo, 80)) on conflict do nothing;
  get diagnostics n = row_count;
  return n = 1;
end $$;

-- Alta con el pago confirmado. Idempotente: si la sesión ya está confirmada, devuelve la misma alta con nueva = false.
create function portal.contratacion_confirmar(p_sesion text, p_cliente text, p_suscripcion text, p_importe int, p_invitacion_sha text)
returns table (contratacion uuid, referencia text, solicitud uuid, solicitud_ref text, email text, nombre text,
               nueva boolean, invitacion boolean, responsable text)
language plpgsql security definer set search_path = portal, pg_temp as $$
declare
  c portal.contrataciones;
  u uuid; sid uuid; sref text; resp uuid; resp_nombre text; con_clave boolean; inv boolean := false;
  descripcion text;
begin
  if not portal.es_proceso_pagos() then raise exception 'Sin permiso' using errcode = '42501'; end if;
  select * into c from portal.contrataciones x where x.stripe_sesion = p_sesion for update;
  if not found then raise exception 'Contratación inexistente'; end if;

  if c.estado = 'confirmada' then
    select s.referencia into sref from portal.solicitudes s where s.id = c.solicitud_id;
    select p.nombre_visible into resp_nombre from portal.solicitudes s join portal.personal p on p.user_id = s.responsable_id where s.id = c.solicitud_id;
    return query select c.id, c.referencia, c.solicitud_id, sref, c.email, c.nombre, false, false, resp_nombre;
    return;
  end if;
  -- El primer cobro de la suscripción es la cuota mensual: si no coincide, no se da de alta.
  if p_importe is distinct from c.importe_mensual_cent then raise exception 'El importe cobrado no coincide con la contratación'; end if;

  -- Cliente: se reutiliza la cuenta si el correo ya existe; si no, se crea la ficha.
  select us.id into u from identidad."user" us where us.email = c.email;
  if u is null then
    insert into identidad."user" (name, email, "emailVerified") values (c.nombre, c.email, false) returning id into u;
  end if;
  if not exists (select 1 from portal.perfiles where user_id = u) then
    insert into portal.perfiles (user_id, tipo, nombre, telefono, localidad, version_privacidad, acepta_privacidad_at)
      values (u, 'particular', c.nombre, c.telefono, c.localidad_vivienda, c.condiciones_version, c.privacidad_aceptada_at);
  end if;
  con_clave := exists (select 1 from identidad."account" a where a."userId" = u and a."providerId" = 'credential' and a.password is not null);

  -- La solicitud la «envía» el propio cliente: así se generan su lista de documentación y el aviso al despacho.
  descripcion := format('Alta en Defensa al Propietario (%s). Vivienda en %s, %s. Plan de %s meses: %s al mes, %s el primer año. Referencia de la contratación: %s.',
    case c.modo when 'pruebas' then 'MODO PRUEBAS' else 'pago confirmado' end,
    c.localidad_vivienda,
    case c.situacion when 'alquilada' then 'ya alquilada' else 'pendiente de alquilar' end,
    c.meses, to_char(c.importe_mensual_cent / 100.0, 'FM990D00') || ' €', to_char(c.importe_anual_cent / 100.0, 'FM9990D00') || ' €',
    c.referencia);
  perform set_config('app.user_id', u::text, true);
  insert into portal.solicitudes (cliente_id, tipo_asunto_id, descripcion, localidad, contacto_preferido)
    values (u, 'defensa-propietario', descripcion, c.localidad_vivienda, case when c.telefono is null then 'correo' else 'telefono' end)
    returning id, solicitudes.referencia into sid, sref;
  update portal.solicitudes set estado = 'enviada' where id = sid;

  -- Responsable: el configurado en ajustes («defensa_propietario.responsable»). Sin él, queda en la bandeja común.
  select p.user_id, p.nombre_visible into resp, resp_nombre from portal.ajustes a
    join portal.personal p on p.user_id::text = a.valor and p.activo and p.rol in ('administrador', 'abogado', 'apoyo')
    where a.clave = 'defensa_propietario.responsable';
  if resp is not null then
    perform set_config('app.user_id', resp::text, true);
    update portal.solicitudes set responsable_id = resp,
      estado_visible = 'Alta confirmada. Sube tu contrato de alquiler (o el borrador) y la documentación de la vivienda en «Documentación pendiente». Te llamaremos para empezar.'
      where id = sid;
    perform portal.encolar_aviso(resp, 'despacho', 'aviso_interno', sid, interval '0');
  end if;
  perform set_config('app.user_id', '', true);

  if not con_clave and p_invitacion_sha ~ '^[0-9a-f]{64}$' then
    update portal.invitaciones set usada_at = now() where user_id = u and usada_at is null;
    insert into portal.invitaciones (user_id, token_sha256, expira_at) values (u, p_invitacion_sha, now() + interval '7 days');
    inv := true;
  end if;

  update portal.contrataciones x set estado = 'confirmada', confirmada_at = now(), cliente_id = u, solicitud_id = sid,
    stripe_cliente = nullif(p_cliente, ''), stripe_suscripcion = nullif(p_suscripcion, ''), importe_cobrado_cent = p_importe
    where x.id = c.id;
  perform portal.registrar_evento(sid, 'contratacion_confirmada',
    jsonb_build_object('referencia', c.referencia, 'producto', c.producto, 'modo', c.modo, 'importe_mensual_cent', c.importe_mensual_cent,
      'condiciones', c.condiciones_version, 'inicio_inmediato', c.inicio_inmediato), false);

  return query select c.id, c.referencia, sid, sref, c.email, c.nombre, true, inv, resp_nombre;
end $$;

-- La sesión de pago caducó sin pagar: la contratación queda cerrada (si ya estaba confirmada, no cambia).
create function portal.contratacion_caducar(p_sesion text) returns void
language plpgsql security definer set search_path = portal, pg_temp as $$
begin
  if not portal.es_proceso_pagos() then raise exception 'Sin permiso' using errcode = '42501'; end if;
  update portal.contrataciones set estado = 'caducada', caducada_at = now() where stripe_sesion = p_sesion and estado = 'iniciada';
end $$;

-- Estado para la página de confirmación: sin datos personales.
create function portal.contratacion_estado(p_sesion text) returns table (estado text, referencia text, producto text, modo text)
language plpgsql security definer set search_path = portal, pg_temp as $$
begin
  if not portal.es_proceso_pagos() then raise exception 'Sin permiso' using errcode = '42501'; end if;
  return query select x.estado, x.referencia, x.producto, x.modo from portal.contrataciones x where x.stripe_sesion = p_sesion;
end $$;

revoke execute on function portal.es_proceso_pagos(), portal.contratacion_iniciar(jsonb), portal.contratacion_sesion(uuid, text),
  portal.pago_evento_nuevo(text, text), portal.contratacion_confirmar(text, text, text, int, text), portal.contratacion_caducar(text),
  portal.contratacion_estado(text) from public;
grant execute on function portal.es_proceso_pagos(), portal.contratacion_iniciar(jsonb), portal.contratacion_sesion(uuid, text),
  portal.pago_evento_nuevo(text, text), portal.contratacion_confirmar(text, text, text, int, text), portal.contratacion_caducar(text),
  portal.contratacion_estado(text) to portal_app;
