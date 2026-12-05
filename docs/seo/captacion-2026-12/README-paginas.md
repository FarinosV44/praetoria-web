# Captación de particulares — bloque 2: páginas nuevas

- `/abogado-herencias-valencia/` (servicio `civil-herencias`, ya existía sin página propia) y `/abogado-desahucio-impago-valencia/` (servicio nuevo `civil-desahucio-impago`). Se pintan con `ServicePage`, como el resto de servicios: datos estructurados `Service` y `FAQPage`, contacto del área general (teléfono de la centralita y WhatsApp general), medición existente (`cta_click` con `servicio`, `phone_click`, `whatsapp_click`).
- Campo nuevo `situaciones` en los servicios: lista de situaciones en palabras del cliente bajo la cabecera, con enlace a la consulta.
- Enlaces de entrada: `/derecho-civil/` (recorridos), `/herencia-que-hacer/`, `/ocupacion-alquiler-valencia/`, `/abogado-el-puig/` y el servicio de vivienda (asuntos relacionados). `/demanda-contrato-alquiler-que-hacer/` conserva su enfoque (quien ha recibido una demanda) y no se toca.
- `/familia/`: los tres recorridos usan las palabras del cliente («Quiero divorciarme de mutuo acuerdo», «Tenemos hijos o una vivienda y no llegamos a un acuerdo», «Mi expareja no paga la pensión o no cumple las visitas»). `/abogado-divorcio-horta-nord-valencia/` ya muestra el importe (399 € en total, 199,50 € por cónyuge), qué incluye y cuándo se aplica: no se cambia.
- `/abogado-el-puig/`: bloque «Lo que más nos consultan en El Puig y l'Horta Nord» con enlaces a despido, divorcio, herencias e impago de alquiler. La dirección y el teléfono salen de `site.ts`; el horario no figura en el repositorio y no se ha añadido.
- `robots.txt` de producción: `User-agent: *` con `Allow: /` (Googlebot y OAI-SearchBot pueden rastrear). Las dos páginas nuevas están en el sitemap, con canonical propio y sin noindex.
- Revisión jurídica: las dos páginas llevan `revision: 'pendiente'` (aviso solo en la previsualización). Al validarlas el letrado, se cambia a `revisado`.

Tras publicar, inspeccionar en Search Console: las dos páginas nuevas, `/derecho-civil/`, `/familia/` y `/abogado-el-puig/`.
