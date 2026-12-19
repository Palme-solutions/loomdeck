// Utilidades para trabajar con el HTML que genera Tiptap.
// Usan DOMParser (no ejecuta scripts ni carga imágenes), a diferencia de
// `div.innerHTML = html`, que SÍ dispara <img onerror=...> aunque el div no esté en el DOM.

const escapar = (s = '') =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function parsear(html = '') {
  return new DOMParser().parseFromString(html || '', 'text/html');
}

/** Texto plano de un fragmento HTML. */
export function quitarEtiquetasHtml(html = '') {
  return (parsear(html).body.textContent || '').trim();
}

/** Texto plano conservando un salto de línea entre bloques (para pasar a "Código"). */
export function htmlATexto(html = '') {
  const { body } = parsear(html);
  if (!body.children.length) return (body.textContent || '').trim();
  return Array.from(body.children)
    .map((el) => el.textContent || '')
    .join('\n')
    .trim();
}

/** Texto plano -> párrafos HTML (para pasar de "Código" a Normal/Cita). */
export function textoAHtml(texto = '') {
  return texto
    .split('\n')
    .map((linea) => `<p>${escapar(linea)}</p>`)
    .join('');
}

/** Bloques de primer nivel (<p>, <blockquote>, <ul>...) como strings HTML. */
export function bloquesDe(html = '') {
  return Array.from(parsear(html).body.childNodes)
    .map((n) => {
      if (n.nodeType === 1) return n.outerHTML;
      if (n.nodeType === 3 && n.textContent.trim()) {
        return `<p>${escapar(n.textContent)}</p>`;
      }
      return '';
    })
    .filter(Boolean);
}

export const contarBloques = (html) => bloquesDe(html).length;

/** Divide el HTML en [antes, después] del bloque número `n`. */
export function dividirHtml(html, n) {
  const bloques = bloquesDe(html);
  return [bloques.slice(0, n).join(''), bloques.slice(n).join('')];
}