# Captación de particulares — diciembre de 2026

Dos bloques revisables por separado:

1. **Laboral** (rama `captacion/laboral`): solo enlaces contextuales, textos breves y llamadas a la acción complementarias. No cambia ninguna URL, title, H1 ni canonical de las páginas laborales (ver `inventario-laboral-antes.md` y `inventario-laboral-despues.md`).
2. **Páginas nuevas** (rama `captacion/herencias-desahucio`): herencias, desahucio por impago, recorrido del divorcio en `/familia/` y página local de El Puig.

## Datos de partida (Search Console y Analytics vía DinoRANK, 06/09–04/12/2026)

- Todo el sitio: 101 clics y 20.040 impresiones en 90 días. Las páginas laborales casi no reciben clics orgánicos: `/despido-valencia-que-hacer/` 386 impresiones (pos. 25,8), `/impugnar-despido/` 293 (pos. 47,4), `/abogado-laboralista-valencia/` 191 (pos. 28,6), con 0 clics cada una. Las llamadas de laboral llegan sobre todo por otros canales (ficha de Google, boca a boca), no por la web orgánica.
- Analytics no tiene conversiones configuradas: los eventos `phone_click`, `whatsapp_click`, `cta_click` y `form_success` existen, pero no están marcados como conversión en GA4. Hay un hueco de datos del 26/10 al 13/11 (migración de la web).
- `demanda-contrato-alquiler-que-hacer` tiene 498 impresiones (pos. 26) con consultas como «demanda de arrendamiento»: hay demanda de alquiler que no tiene página comercial.
- `herencia-que-hacer`: 71 impresiones en posiciones 64-81 («jurídica herencias», «tramitación de herencias»).

## Alta médica (segunda fase propuesta)

«impugnar alta médica» tiene unas 480 búsquedas al mes en España (DinoRANK, 05/12/2026) y el despacho lleva casos reales de altas de mutua y del INSS. Hoy el servicio `laboral-altas` no tiene página propia. Propuesta: `/impugnar-alta-medica/` como segunda fase, con los plazos por emisor (servicio público de salud, INSS, mutua) revisados por el letrado. En esta fase solo se distingue en una pregunta frecuente de `/incapacidad-permanente/`.

## Seguimiento a 14 y 30 días

Por URL (Search Console y GA4, mismo periodo anterior como referencia): clics, impresiones, posición media, consultas que encajan con el servicio, y eventos `phone_click` (destino laboral/general), `whatsapp_click`, `cta_click` (servicio) y `form_success` con `landing` igual a la URL. Antes, marcar en GA4 `phone_click`, `whatsapp_click` y `form_success` como eventos clave.
