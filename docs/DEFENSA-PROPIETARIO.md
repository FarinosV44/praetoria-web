# Defensa al Propietario

Plan anual de servicios jurídicos para propietarios particulares que alquilan su vivienda habitual (encargo del propietario, 12/12/2026).

## URLs

| URL | Qué es | Estado |
| --- | --- | --- |
| `/defensa-al-propietario/` | Página comercial: precio y «Contratar» en el primer bloque, tres pasos, alcance, negociación previa, demanda, preguntas | Lista para publicar, indexable y en el sitemap |
| `/defensa-al-propietario/inmobiliarias/` | Captación de inmobiliarias y administradores de fincas, con formulario propio | Lista para publicar, indexable y en el sitemap |
| `/defensa-al-propietario/condiciones/` | Condiciones de contratación (versión aceptada), desistimiento y modelo de formulario | Lista para publicar. Mientras las reglas de renovación no estén aprobadas, la web publicada no las muestra |
| `/defensa-al-propietario/contratar/` | Contratación online (datos mínimos, resumen previo, casillas, pago) | **Solo en pruebas.** Con el cobro apagado responde 404 |
| `/defensa-al-propietario/contratar/confirmacion/` | Vuelta de Stripe: consulta el estado, no da de alta | Solo con el cobro en pruebas o activo |
| `/api/contratar/defensa-al-propietario/` | Guarda la contratación y abre Stripe Checkout | 404 con el cobro apagado |
| `/api/pagos/stripe/` | Avisos de Stripe (webhook), con firma | 404 con el cobro apagado |
| `/api/colaboracion/` | Solicitudes de agencias, aparte de las consultas | Activa |
| 4 guías del blog | `que-revisar-antes-de-firmar-contrato-alquiler-vivienda`, `inquilino-no-paga-alquiler-que-hacer-primer-impago`, `masc-desahucio-impago-negociacion-previa`, `revisar-contratos-alquiler-inmobiliaria-administrador-fincas` | **Pendientes de revisión jurídica** (`revision: pendiente`): solo en la previsualización, con aviso y `noindex` |

## Dónde se cambia cada cosa

- **Oferta, textos y aprobaciones:** `src/lib/defensa-propietario.ts`. Precio (`precioMensualCent`), duración, **tarifa de la demanda** (`tarifaDemandaCent`, `null` hasta que se apruebe: nunca se inventa), versión de las condiciones (`condicionesVersion`: súbela cada vez que cambie el texto), propuesta de renovación y baja, y `aprobaciones`.
- **Modo de cobro:** `src/lib/pagos/cobro.ts` (`modoCobro`).
- **Documentación que se pide tras el alta:** plantilla «Defensa al Propietario» del portal (migración `0019`), editable en `/admin/plantillas/`.
- **Responsable de las altas:** ajuste `defensa_propietario.responsable` en `portal.ajustes` con el `user_id` de un abogado o persona de apoyo activos. Sin él, las altas quedan en la bandeja común y el aviso al despacho lo indica: «SIN RESPONSABLE».

## Recorrido de una contratación

1. **Página** → «Contratar Defensa al Propietario». Con el cobro apagado lleva a `/contacto/?servicio=civil-defensa-propietario`; con el cobro en pruebas o activo, a `/defensa-al-propietario/contratar/`.
2. **Alta**: nombre, correo, teléfono (opcional), localidad de la vivienda y si está por alquilar o ya alquilada. Si ya está alquilada y hay rentas debidas, no deja seguir y deriva al encargo puntual. Antes de pagar se ven el precio mensual y el total del primer año, la periodicidad, la duración, la renovación y la baja, lo que incluye la cuota, lo que va aparte, las condiciones y el desistimiento. Tres casillas sin premarcar: condiciones, privacidad y, por separado y opcional, el inicio inmediato. El botón final dice «Contratar con obligación de pago».
3. **Servidor**: guarda la contratación (`portal.contrataciones`, estado `iniciada`) con la versión de las condiciones y la hora de aceptación, y crea la sesión de Stripe Checkout (suscripción mensual de 9,90 €, con clave de idempotencia por contratación).
4. **Stripe** cobra y envía el aviso firmado `checkout.session.completed` a `/api/pagos/stripe/`.
5. **Webhook**: comprueba la firma, registra el evento y da de alta en la misma transacción. Un reintento del mismo evento responde `duplicado` y no hace nada. Si el alta falla, el evento no queda registrado y Stripe lo reintenta. Comprueba además que el importe cobrado sea la cuota.
6. **Alta en el portal**: crea o reutiliza la ficha del cliente, abre una solicitud `defensa-propietario` ya enviada, con su lista de documentación, y la asigna al responsable configurado. Si el cliente aún no tiene contraseña, prepara una invitación al área de clientes.
7. **Correos**, solo la primera vez:
   - al cliente, con las condiciones aceptadas, el importe, el desistimiento, el siguiente paso y el enlace de acceso;
   - al despacho (`info@`), con la referencia, quién llama y el enlace al panel. Este no lleva datos del cliente.
8. **Documentación**: el cliente la sube en el área de clientes. Cada documento queda fechado en la solicitud, y el panel muestra lo que falta y lo que hay que validar.
9. **Cancelación**: si el cliente vuelve atrás desde Stripe, no se cobra nada. Cuando la sesión caduca (30 minutos), el aviso `checkout.session.expired` la cierra (`caducada`).

## Medición (GA4, solo con consentimiento y sin datos personales)

| Evento | Cuándo |
| --- | --- |
| `contratar_click` | Clic en «Contratar Defensa al Propietario» (vaya a la contratación o al formulario): `servicio`, `destino`, `ubicacion` |
| `begin_checkout` | El servidor ha creado la sesión de pago y se abre Stripe |
| `alta_confirmada` | La página de confirmación muestra el alta confirmada por el webhook (una vez por contratación) |
| `colaboracion_success` | Solicitud de colaboración de una agencia aceptada por el servidor: `tipo` (inmobiliaria o administrador) |

`form_start` y `form_error` se reutilizan con `tipo=contratacion` y `tipo=colaboracion`. Ni el nombre, ni el correo, ni la referencia llegan a Analytics. Para verlos en GA4, márcalos como eventos clave.

## Colaboración de agencias

Formulario: nombre, agencia, actividad, provincia, correo profesional (no se aceptan buzones gratuitos), volumen aproximado y privacidad.

Llega por Resend con el asunto «COLABORACIÓN · …» y el formulario `colaboracion-inmobiliaria`. La copia se guarda en `~/consultas-web/` con `tipo: colaboracion`. Así no se mezcla con las consultas de particulares.

No se anuncian comisiones ni condiciones comerciales.

## Pruebas

- `src/lib/pagos/pagos.test.mts`: precio, palabras prohibidas, modo de cobro, firma, evento, sesión de Checkout contra un Stripe simulado y validaciones.
- `portal/tests/db/contratacion.test.ts`: con el rol real `portal_app`. Solo el proceso de pagos puede usar las funciones; cubre también el evento duplicado, el alta idempotente, el importe que no coincide, el responsable, el cliente con contraseña y la caducidad.
- `tests/e2e/defensa.spec.ts` y `defensa-movil.spec.ts` (CI): página, enlaces, formulario de contacto con el plan, deuda previa, área civil, condiciones, agencias y móvil.
- `portal/tests/e2e/defensa-pago.spec.ts`: recorrido completo en escritorio y móvil contra la app, Postgres, SMTP local y un Stripe simulado. Cubre el resumen previo, el pago correcto, la vuelta antes del aviso, la firma falsa, el aviso duplicado, los correos y la cancelación con caducidad. Se ejecuta así:

  ```bash
  export STRIPE_SECRET_KEY=sk_test_local STRIPE_WEBHOOK_SECRET=whsec_local DEFENSA_COBRO=pruebas SITE_INDEXABLE=false \
         STRIPE_API_BASE=http://127.0.0.1:4243 SMTP_HOST=127.0.0.1 SMTP_PORT=2525   # y las del portal
  npm run build && npx next start -p 3100 &
  node --experimental-strip-types portal/scripts/smtp-dev.ts &
  CHROMIUM_PATH=… npx playwright test -c portal/playwright.defensa.config.ts
  ```

## Probar con Stripe de verdad en modo pruebas (sitio de pruebas de Hostinger)

1. En Stripe, en modo de pruebas, crea una clave restringida con permiso de escritura en Checkout Sessions (`rk_test_…`) o usa la secreta de pruebas.
2. Crea el endpoint `https://SITIO-DE-PRUEBAS/api/pagos/stripe/` (con la barra final: Stripe no sigue redirecciones) con los eventos `checkout.session.completed`, `checkout.session.async_payment_succeeded` y `checkout.session.expired`. Copia su secreto `whsec_…`.
3. En el sitio de pruebas, añade `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` y `DEFENSA_COBRO=pruebas`, con `SITE_INDEXABLE=false`.
4. Aplica la migración `0019` en la base de datos de ese sitio (`npm run db:migrate`) y vuelve a publicar.
5. Paga con la tarjeta 4242 4242 4242 4242. Para probar el reintento, reenvía el evento desde el panel de Stripe: la respuesta debe ser `{"ok":true,"duplicado":true}`.

## Lo que bloquea el cobro real

Mientras falte algo de esta lista, `modoCobro()` devuelve `apagado` en la web publicada:

1. **Aprobar el alcance contractual** del plan (texto de `src/lib/defensa-propietario.ts` y de `/defensa-al-propietario/condiciones/`) → `aprobaciones.alcance = true`.
2. **Fijar y aprobar el precio de abonado de la demanda** → `tarifaDemandaCent` con el importe en céntimos, IVA incluido, y `aprobaciones.tarifaDemanda = true`.
3. **Aprobar las reglas de renovación y baja**, incluido qué pasa si el propietario quiere darse de baja antes de los 12 meses → actualizar `RENOVACION_BAJA.propuesta` y `aprobaciones.renovacionBaja = true`. Hay que decidir también si la suscripción se cancela sola al terminar los 12 meses o se renueva, y configurarlo en Stripe.
4. **Configurar el cobro**: cuenta de Stripe en modo real a nombre de PRAETORIA SL, clave `sk_live_`/`rk_live_`, endpoint del webhook en `https://praetoriaabogados.es/api/pagos/stripe/`, variables en Hostinger (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `DEFENSA_COBRO=activo`), migración `0019` aplicada en la base de datos de producción → `aprobaciones.cobro = true`.

Cuando todo esté, se sube `condicionesVersion` (deja de ser «borrador») y se publica.
