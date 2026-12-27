import DOMPurify from 'dompurify';

const LIMPIAR_TAREA = /^(?:[-*•+]|\d+[.)]|\[[ xX]?\]|☑|☐)\s*/;

export function extraerItemsLista(html = '') {
  if (!html || typeof window === 'undefined') return [];

  const limpio = DOMPurify.sanitize(html, { ALLOWED_TAGS: ['li', 'p', 'br', 'strong', 'em', 'code'] });
  const doc = new DOMParser().parseFromString(limpio, 'text/html');

  const lis = [...doc.querySelectorAll('li')];
  if (lis.length > 0) {
    return lis
      .map((li, idx) => {
        const texto = (li.textContent || '').replace(LIMPIAR_TAREA, '').trim();
        if (!texto) return null;
        return { id: `li-${idx}`, texto };
      })
      .filter(Boolean);
  }

  const bloques = [...doc.querySelectorAll('p')];
  const lineas =
    bloques.length > 0
      ? bloques.flatMap((p) => (p.innerHTML || '').split(/<br\s*\/?>/i).map((frag) => {
          const tmp = document.createElement('div');
          tmp.innerHTML = frag;
          return tmp.textContent || '';
        }))
      : (doc.body.textContent || '').split(/\r?\n/);

  return lineas
    .map((l) => l.trim())
    .filter((l) => LIMPIAR_TAREA.test(l))
    .map((l, idx) => ({
      id: `ln-${idx}`,
      texto: l.replace(LIMPIAR_TAREA, '').trim(),
    }))
    .filter((item) => item.texto.length > 0);
}