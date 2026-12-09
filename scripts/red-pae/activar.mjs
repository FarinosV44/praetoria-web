// Activa el distintivo de la Red PAE cuando el punto ya figura en el directorio oficial.
// Uso: npm run red-pae:activar -- --ficha <URL de la ficha oficial> --titular "<titular registrado>"
//      npm run red-pae:activar -- --desactivar
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const raiz = (r) => fileURLToPath(new URL(`../../${r}`, import.meta.url));
const CONFIG = raiz('src/lib/red-pae.ts');
const ORIGEN = raiz('fotos/marcas/red-pae.png');
const DESTINO = raiz('public/marcas/red-pae.png');

const args = process.argv.slice(2);
const valor = (k) => {
  const i = args.indexOf(k);
  return i >= 0 ? args[i + 1] : undefined;
};
const desactivar = args.includes('--desactivar');
const ficha = valor('--ficha');
const titular = valor('--titular') ?? '';

if (!desactivar && !/^https:\/\//.test(ficha ?? '')) {
  console.error('Falta la ficha oficial: --ficha https://… (URL del punto en el directorio de la Red PAE)');
  process.exit(1);
}

const hoy = new Date().toISOString().slice(0, 10);
const bloque = desactivar
  ? `export const RED_PAE: RedPaeConfig = {\n  activo: false,\n  fichaUrl: '',\n  titular: '',\n  comprobado: '',\n};`
  : `export const RED_PAE: RedPaeConfig = {\n  activo: true,\n  fichaUrl: ${JSON.stringify(ficha)},\n  titular: ${JSON.stringify(titular)},\n  comprobado: '${hoy}',\n};`;
const src = readFileSync(CONFIG, 'utf8');
const nuevo = src.replace(/export const RED_PAE: RedPaeConfig = \{[\s\S]*?\n\};/, bloque);
if (nuevo === src && !src.includes(bloque)) {
  console.error('No se encontró el bloque RED_PAE en src/lib/red-pae.ts');
  process.exit(1);
}
writeFileSync(CONFIG, nuevo);

if (desactivar) {
  rmSync(DESTINO, { force: true });
  console.log('Red PAE desactivada: bloque oculto y logotipo retirado de public/.');
} else {
  if (!existsSync(ORIGEN)) {
    console.error('Falta el logotipo original en fotos/marcas/red-pae.png');
    process.exit(1);
  }
  mkdirSync(raiz('public/marcas'), { recursive: true });
  copyFileSync(ORIGEN, DESTINO);
  console.log(`Red PAE activada (${hoy}): ficha ${ficha}${titular ? `, titular ${titular}` : ''}. Revisa, haz build y abre un PR.`);
}
