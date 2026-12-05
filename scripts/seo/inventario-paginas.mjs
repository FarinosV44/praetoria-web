// Inventario de un conjunto de páginas del HTML generado (out/): title, H1, canonical, robots,
// enlaces internos y destinos de contacto (teléfono, WhatsApp, formulario). Sirve para comparar
// antes y después de un cambio en páginas que ya captan clientes.
//
// Uso: node scripts/seo/inventario-paginas.mjs out ruta1 ruta2 ... > informe.md
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const [dir = 'out', ...rutas] = process.argv.slice(2);
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const texto = (s) => decode(s.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();

const filas = [];
for (const ruta of rutas) {
  const f = join(dir, ruta.replace(/^\/|\/$/g, ''), 'index.html');
  if (!existsSync(f)) {
    filas.push(`## ${ruta}\n\n**No existe en ${dir}/**\n`);
    continue;
  }
  const html = readFileSync(f, 'utf8');
  const main = html.match(/<main[\s\S]*?<\/main>/)?.[0] ?? html;
  const title = texto(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '');
  const h1 = texto(main.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '');
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? '—';
  const robots = html.match(/<meta name="robots" content="([^"]+)"/)?.[1] ?? '(sin meta robots)';
  const hrefs = [...main.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({ href: decode(m[1]), txt: texto(m[2]) }));
  const internos = [...new Set(hrefs.filter((a) => a.href.startsWith('/') && !a.href.startsWith('/contacto') && !a.href.startsWith('/que-me-llame')).map((a) => a.href.split('#')[0]))].sort();
  const contacto = hrefs
    .filter((a) => /^(tel:|https:\/\/wa\.me\/|\/contacto\/|\/que-me-llame-un-abogado\/)/.test(a.href))
    .map((a) => `${a.href.replace(/\?text=.*$/, '?text=…')} — «${a.txt}»`);
  filas.push(
    [
      `## ${ruta}`,
      '',
      `- **title:** ${title}`,
      `- **H1:** ${h1}`,
      `- **canonical:** ${canonical}`,
      `- **robots:** ${robots}`,
      `- **Enlaces internos (${internos.length}):** ${internos.join(', ')}`,
      `- **Destinos de contacto (${contacto.length}):**`,
      ...contacto.map((c) => `  - ${c}`),
      '',
    ].join('\n'),
  );
}
process.stdout.write(filas.join('\n'));
