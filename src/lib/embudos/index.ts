// Registro de embudos (solo servidor: la landing pasa al navegador el embudo ya resuelto, que es serializable).
import type { Embudo, Idioma } from './tipos';
import { embudoEnvases } from './envases';
import { EMBUDOS_ES } from './empresa';

export function obtenerEmbudo(id: string, lang: Idioma): Embudo {
  if (id === 'envases') return embudoEnvases(lang);
  const e = EMBUDOS_ES[id];
  if (!e) throw new Error(`Embudo desconocido: «${id}» (src/lib/embudos)`);
  if (lang !== 'es') throw new Error(`El embudo «${id}» solo existe en español`);
  return e;
}
