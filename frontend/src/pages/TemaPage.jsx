import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useParams, useNavigate } from 'react-router-dom';
import DOMPurify from 'dompurify';
import {
  ArrowLeft,
  Send,
  MessageSquare,
  BookOpen,
  Copy,
  Check,
  Pencil,
  Trash2,
  Lock,
  Globe,
  Image as ImageIcon,
  X,
  Search,
  Download,
  RefreshCw,
  Share2,
} from 'lucide-react';
import {
  getTemas,
  actualizarTema,
  getEntradasPorTema,
  crearEntrada,
  actualizarEntrada,
  eliminarEntrada,
} from '../api';
import { ICON_MAP } from '../constants/temaConfig';
import { ICON_MODES } from '../constants/iconModes';
import { cfgDesdeEntrada } from '../constants/imagenLayouts';
import { quitarEtiquetasHtml } from '../utils/htmlBloques';
import useImagenAdjunta from '../hooks/useImagenAdjunta';
import EditorRico from '../components/EditorRico';
import ModalRecorteImagen from '../components/ModalRecorteImagen';
import PanelImagen from '../components/PanelImagen';
import ComposicionImagen from '../components/ComposicionImagen';
import { DefsFormasImagen } from '../components/ImagenEntrada';
import SmartWidgetHost from '../components/widgets/SmartWidgetHost';

DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'A') {
    node.setAttribute('target', '_blank');
    node.setAttribute('rel', 'noopener noreferrer');
  }
});

const MAX_MB_IMAGEN = 10;
const fechaLocal = (f) => new Date(f).toLocaleString('es-CL');
const ACCEPT_IMAGEN = 'image/jpeg,image/png,image/webp,image/gif';

function descargarArchivo(nombre, contenido, mime) {
  const blob = new Blob([contenido], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/* ------------------------------------------------------------------ */

function TextoEntrada({ estilo, html, color, sobreImagen = false }) {
  const limpio = useMemo(() => DOMPurify.sanitize(html || ''), [html]);
  if (!limpio) return null;

  const comun = [
    '[&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:underline [&_a]:underline-offset-2',
    sobreImagen
      ? '[&_blockquote]:border-l-4 [&_blockquote]:border-white/70 [&_blockquote]:pl-3 [&_blockquote]:py-1 [&_blockquote]:my-2 [&_blockquote]:italic [&_blockquote]:bg-white/10 [&_blockquote]:rounded-r-xl'
      : '[&_blockquote]:border-l-4 [&_blockquote]:border-violet-400 [&_blockquote]:pl-3 [&_blockquote]:py-1 [&_blockquote]:my-2 [&_blockquote]:italic [&_blockquote]:text-slate-600 [&_blockquote]:bg-violet-50/50 [&_blockquote]:rounded-r-xl',
    sobreImagen
      ? '[&_code]:bg-black/30 [&_code]:text-white [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded-md [&_code]:font-mono [&_code]:text-[0.88em] [&_code]:not-italic'
      : '[&_code]:bg-slate-100 [&_code]:text-violet-700 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded-md [&_code]:font-mono [&_code]:text-[0.88em] [&_code]:not-italic',
    '[&_pre]:bg-[#0f172a] [&_pre]:text-slate-100 [&_pre]:p-3 [&_pre]:rounded-xl [&_pre]:overflow-x-auto [&_pre]:my-2 [&_pre]:not-italic [&_pre_code]:bg-transparent [&_pre_code]:text-inherit [&_pre_code]:p-0',
  ].join(' ');

  if (estilo === 'cita') {
    return (
      <blockquote
        className={`flow-root pl-4 py-1.5 pr-3 border-l-4 italic rounded-r-xl text-sm sm:text-[15px] leading-relaxed [&_p]:mb-1 ${comun} ${
          sobreImagen ? 'bg-white/10 text-white' : 'bg-violet-50/40 text-slate-700'
        }`}
        style={{ borderColor: sobreImagen ? 'rgba(255,255,255,.7)' : color }}
        dangerouslySetInnerHTML={{ __html: limpio }}
      />
    );
  }

  return (
    <div
      className={`text-sm sm:text-[15px] leading-relaxed [&_p]:mb-1.5 [&_p:last-child]:mb-0 ${comun} ${
        sobreImagen ? 'text-white' : 'text-slate-800'
      }`}
      dangerouslySetInnerHTML={{ __html: limpio }}
    />
  );
}

function BloqueCodigo({ codigo, copiado = false, onCopiar }) {
  return (
    <div className="rounded-2xl overflow-hidden bg-[#0f172a] border border-slate-700/80 shadow-inner">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-800/80 border-b border-slate-700/60">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-300" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          <span className="ml-2 text-[11px] font-mono text-slate-300">snippet</span>
        </div>
        {onCopiar && (
          <button
            type="button"
            onClick={onCopiar}
            className="flex items-center gap-1 text-[11px] font-medium text-slate-200 hover:text-white bg-slate-700/70 hover:bg-slate-600 px-2.5 py-1 rounded-lg transition cursor-pointer"
          >
            {copiado ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                Copiado
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                Copiar
              </>
            )}
          </button>
        )}
      </div>
      <pre className="p-3 sm:p-4 overflow-x-auto text-xs sm:text-sm font-mono text-slate-100 leading-relaxed whitespace-pre">
        <code>{codigo || '// Tu código aparecerá aquí'}</code>
      </pre>
    </div>
  );
}

function BotonBorrar({ onConfirmar, conTexto = false }) {
  const [pidiendo, setPidiendo] = useState(false);

  useEffect(() => {
    if (!pidiendo) return undefined;
    const t = setTimeout(() => setPidiendo(false), 3500);
    return () => clearTimeout(t);
  }, [pidiendo]);

  if (pidiendo) {
    return (
      <span className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setPidiendo(false);
            onConfirmar();
          }}
          className="font-semibold text-rose-600 hover:underline cursor-pointer"
        >
          ¿Borrar?
        </button>
        <button
          type="button"
          onClick={() => setPidiendo(false)}
          className="text-slate-500 hover:underline cursor-pointer"
        >
          No
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPidiendo(true)}
      aria-label="Borrar entrada"
      className="flex items-center gap-1 text-slate-400 hover:text-rose-500 transition cursor-pointer"
    >
      <Trash2 className="w-3.5 h-3.5" />
      {conTexto && <span>Borrar</span>}
    </button>
  );
}

/* ------------------------------------------------------------------ */

export default function TemaPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [tema, setTema] = useState(null);
  const [entradas, setEntradas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');
  const [aviso, setAviso] = useState(null);

  // Compositor
  const [, setEstilo] = useState('normal');
  const [modoNueva, setModoNueva] = useState('default');
  const [contenido, setContenido] = useState('');
  const [contenidoJson, setContenidoJson] = useState(null);
  const [respondiendoA, setRespondiendoA] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const nueva = useImagenAdjunta();
  const compositorRef = useRef(null);

  // Mapa local de modos por entrada
  const [modosPorEntrada, setModosPorEntrada] = useState({});

  // Edición
  const [editandoId, setEditandoId] = useState(null);
  const [textoEdicion, setTextoEdicion] = useState('');
  const [jsonEdicion, setJsonEdicion] = useState(null);
  const edicion = useImagenAdjunta();
  const snapshotRef = useRef(null);
  const autoguardadoRef = useRef(false);

  const [recorteDe, setRecorteDe] = useState(null);

  // Búsqueda y exportación
  const [busqueda, setBusqueda] = useState('');
  const [menuExportar, setMenuExportar] = useState(false);

  // Varios
  const [copiadoId, setCopiadoId] = useState(null);
  const [comentariosAbiertos, setComentariosAbiertos] = useState(false);
  const [comentario, setComentario] = useState('');
  const [nombreVisitante, setNombreVisitante] = useState(() => {
    try {
      return localStorage.getItem('loomdeck:nombre-visitante') || '';
    } catch {
      return '';
    }
  });

  const avisoTimer = useRef(null);
  const avisar = useCallback((tipo, texto) => {
    clearTimeout(avisoTimer.current);
    setAviso({ tipo, texto });
    avisoTimer.current = setTimeout(() => setAviso(null), 3500);
  }, []);
  useEffect(() => () => clearTimeout(avisoTimer.current), []);

  /* ---------------- carga de datos (con filtro estricto por tema.id) ---------------- */
  const filtrarPorTema = (lista, temaId) =>
    (Array.isArray(lista) ? lista : []).filter(
      (e) => String(e.tema) === String(temaId)
    );

  const cargarTodo = useCallback(async () => {
    setCargando(true);
    setErrorCarga('');
    try {
      const resTemas = await getTemas();
      const encontrado =
        resTemas.data.find((t) => t.slug === slug || String(t.id) === String(slug)) || null;
      setTema(encontrado);
      if (encontrado) {
        try {
          const guardados = JSON.parse(
            localStorage.getItem(`loomdeck:modos-entrada:${encontrado.id}`) || '{}'
          );
          setModosPorEntrada(guardados && typeof guardados === 'object' ? guardados : {});
        } catch {
          setModosPorEntrada({});
        }
        const resEntradas = await getEntradasPorTema(encontrado.id);
        setEntradas(filtrarPorTema(resEntradas.data, encontrado.id));
      }
    } catch (err) {
      console.error(err);
      setErrorCarga(
        err.response?.status === 401
          ? 'Tu sesión expiró. Vuelve a iniciar sesión.'
          : 'No se pudo cargar el tema. Revisa tu conexión.'
      );
    } finally {
      setCargando(false);
    }
  }, [slug]);

  useEffect(() => {
    setTema(null);
    setEntradas([]);
    setComentariosAbiertos(false);
    setEditandoId(null);
    setRespondiendoA(null);
    setBusqueda('');
    setMenuExportar(false);
    setModoNueva('default');
    nueva.limpiar();
    cargarTodo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cargarTodo]);

  const recargar = useCallback(async () => {
    if (!tema) return;
    try {
      const res = await getEntradasPorTema(tema.id);
      setEntradas(filtrarPorTema(res.data, tema.id));
    } catch (err) {
      console.error(err);
      avisar('error', 'No se pudieron actualizar las entradas.');
    }
  }, [tema, avisar]);

  /* ---------------- borrador del compositor ---------------- */
  const claveBorrador = `loomdeck:borrador:${slug}`;

  useEffect(() => {
    let b = null;
    try {
      b = JSON.parse(localStorage.getItem(claveBorrador) || 'null');
    } catch {
      b = null;
    }
    setEstilo('normal');
    setContenido(b?.contenido || '');
    setContenidoJson(b?.json || null);
  }, [claveBorrador]);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        if (quitarEtiquetasHtml(contenido).trim()) {
          localStorage.setItem(
            claveBorrador,
            JSON.stringify({ estilo: 'normal', contenido, json: contenidoJson })
          );
        } else {
          localStorage.removeItem(claveBorrador);
        }
      } catch {
        /* ignorar */
      }
    }, 600);
    return () => clearTimeout(t);
  }, [claveBorrador, contenido, contenidoJson]);

  /* ---------------- advertencia beforeunload si hay cambios sin guardar ---------------- */
  const haySinPublicar = Boolean(
    quitarEtiquetasHtml(contenido).trim() || nueva.preview || editandoId !== null
  );

  useEffect(() => {
    if (!haySinPublicar) return undefined;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [haySinPublicar]);

  /* ---------------- drawer y menú exportar: tecla Esc ---------------- */
  useEffect(() => {
    if (!comentariosAbiertos && !menuExportar) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setComentariosAbiertos(false);
        setMenuExportar(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [comentariosAbiertos, menuExportar]);

  const { principales, respuestasPor, comentariosExternos } = useMemo(() => {
    const propias = entradas.filter((e) => !e.es_comentario);
    const porPadre = new Map();
    propias.forEach((e) => {
      if (e.padre) porPadre.set(e.padre, [...(porPadre.get(e.padre) || []), e]);
    });
    return {
      principales: propias.filter((e) => !e.padre),
      respuestasPor: porPadre,
      comentariosExternos: entradas.filter((e) => e.es_comentario),
    };
  }, [entradas]);

  const principalesFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return principales;
    return principales.filter((e) => {
      const txtPrincipal = quitarEtiquetasHtml(e.contenido || '').toLowerCase();
      if (txtPrincipal.includes(q)) return true;
      const resps = respuestasPor.get(e.id) || [];
      return resps.some((r) =>
        quitarEtiquetasHtml(r.contenido || '').toLowerCase().includes(q)
      );
    });
  }, [principales, respuestasPor, busqueda]);

  /* ---------------- exportación ---------------- */
  const exportarMarkdown = () => {
    if (!tema) return;
    const lineas = [
      `# ${tema.titulo}`,
      tema.descripcion ? `\n> ${tema.descripcion}\n` : '',
      `Exportado el ${fechaLocal(new Date())}\n`,
      '---\n',
    ];
    principales.forEach((e, i) => {
      lineas.push(`## Entrada ${i + 1} (${fechaLocal(e.fecha_creacion)})`);
      if (e.imagen) lineas.push(`![Imagen](${e.imagen})`);
      lineas.push(quitarEtiquetasHtml(e.contenido || '') || '*(Sin texto)*');
      const resps = respuestasPor.get(e.id) || [];
      resps.forEach((r) => {
        lineas.push(`\n> **Respuesta (${fechaLocal(r.fecha_creacion)}):**`);
        if (r.imagen) lineas.push(`> ![Imagen](${r.imagen})`);
        lineas.push(`> ${quitarEtiquetasHtml(r.contenido || '')}`);
      });
      lineas.push('\n---\n');
    });
    descargarArchivo(`${tema.slug || `tema-${tema.id}`}.md`, lineas.join('\n'), 'text/markdown;charset=utf-8');
    setMenuExportar(false);
    avisar('ok', 'Tema exportado a Markdown.');
  };

  const exportarJson = () => {
    if (!tema) return;
    const data = {
      tema: {
        id: tema.id,
        titulo: tema.titulo,
        descripcion: tema.descripcion,
        es_publico: tema.es_publico,
        exportado_el: new Date().toISOString(),
      },
      entradas: principales.map((e) => ({
        id: e.id,
        fecha_creacion: e.fecha_creacion,
        estilo_tarjeta: e.estilo_tarjeta,
        contenido_html: e.contenido,
        contenido_texto: quitarEtiquetasHtml(e.contenido || ''),
        imagen: e.imagen,
        respuestas: (respuestasPor.get(e.id) || []).map((r) => ({
          id: r.id,
          fecha_creacion: r.fecha_creacion,
          contenido_html: r.contenido,
          contenido_texto: quitarEtiquetasHtml(r.contenido || ''),
          imagen: r.imagen,
        })),
      })),
    };
    descargarArchivo(
      `${tema.slug || `tema-${tema.id}`}.json`,
      JSON.stringify(data, null, 2),
      'application/json;charset=utf-8'
    );
    setMenuExportar(false);
    avisar('ok', 'Tema exportado a JSON.');
  };

  /* ---------------- acciones ---------------- */
  const togglePublico = async () => {
    if (!tema) return;
    const nuevoValor = !tema.es_publico;
    try {
      await actualizarTema(tema.id, { es_publico: nuevoValor });
      setTema((t) => ({ ...t, es_publico: nuevoValor }));
      if (!nuevoValor) setComentariosAbiertos(false);
      avisar('ok', nuevoValor ? 'Ahora el hilo es público.' : 'El hilo volvió a ser privado.');
    } catch (err) {
      console.error(err);
      avisar('error', 'No se pudo cambiar la visibilidad.');
    }
  };

  const compartirHilo = async () => {
    if (!tema) return;
    const url = `${window.location.origin}/p/${tema.slug}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: tema.titulo, url });
        return;
      } catch {
        /* usuario canceló */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      avisar('ok', 'Enlace público copiado.');
    } catch {
      avisar('error', 'No se pudo copiar el enlace.');
    }
  };

  const elegirArchivo = (e, destino) => {
    const archivo = e.target.files?.[0];
    e.target.value = '';
    if (!archivo) return;
    if (!archivo.type.startsWith('image/')) {
      avisar('error', 'Ese archivo no es una imagen.');
      return;
    }
    if (archivo.size > MAX_MB_IMAGEN * 1024 * 1024) {
      avisar('error', `La imagen pesa más de ${MAX_MB_IMAGEN} MB.`);
      return;
    }
    (destino === 'nueva' ? nueva : edicion).seleccionar(archivo);
    setRecorteDe(destino);
  };

  const iniciarRespuesta = (id) => {
    setRespondiendoA(id);
    compositorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const guardarModoLocal = (entradaId, modo) => {
    if (!tema || !entradaId || modo === 'default') return;
    setModosPorEntrada((prev) => {
      const siguiente = { ...prev, [entradaId]: modo };
      try {
        localStorage.setItem(
          `loomdeck:modos-entrada:${tema.id}`,
          JSON.stringify(siguiente)
        );
      } catch {
        /* ignorar */
      }
      return siguiente;
    });
  };

  const publicar = async (e) => {
    e?.preventDefault();
    if (!tema || enviando) return;

    const textoPlano = quitarEtiquetasHtml(contenido);
    if (!textoPlano && !nueva.preview) {
      avisar('error', 'Escribe algo o agrega una foto.');
      return;
    }

    setEnviando(true);
    try {
      const fd = new FormData();
      fd.append('tema', tema.id);
      if (respondiendoA) fd.append('padre', respondiendoA);
      fd.append('contenido', contenido.trim());
      if (contenidoJson) fd.append('contenido_json', JSON.stringify(contenidoJson));
      fd.append('estilo_tarjeta', 'normal');
      fd.append('es_comentario', 'false');
      nueva.aFormData(fd, { esCodigo: false });

      const res = await crearEntrada(fd);
      if (res?.data?.id && modoNueva !== 'default') {
        guardarModoLocal(res.data.id, modoNueva);
      }

      setContenido('');
      setContenidoJson(null);
      setRespondiendoA(null);
      setModoNueva('default');
      nueva.limpiar();
      await recargar();
      avisar('ok', 'Nota publicada.');
    } catch (err) {
      console.error('Error al publicar:', err.response?.data || err);
      const detalle = err.response?.data
        ? JSON.stringify(err.response.data)
        : 'No se pudo guardar la nota.';
      avisar('error', detalle);
    } finally {
      setEnviando(false);
    }
  };

  const manejarAtajosCompositor = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      publicar();
    }
  };

  const publicarComentario = async (e) => {
    e.preventDefault();
    if (!comentario.trim() || !tema) return;
    const nombre = nombreVisitante.trim() || 'Visitante';
    try {
      await crearEntrada({
        tema: tema.id,
        contenido: comentario.trim(),
        es_comentario: true,
        autor_nombre: nombre,
        estilo_tarjeta: 'normal',
      });
      try {
        localStorage.setItem('loomdeck:nombre-visitante', nombreVisitante.trim());
      } catch {
        /* ignorar */
      }
      setComentario('');
      await recargar();
    } catch (err) {
      console.error(err);
      avisar('error', 'No se pudo enviar el comentario.');
    }
  };

  const copiarTexto = async (entryId, texto, esCodigo = false) => {
    try {
      await navigator.clipboard.writeText(esCodigo ? texto : quitarEtiquetasHtml(texto));
      setCopiadoId(entryId);
      setTimeout(() => setCopiadoId(null), 1600);
    } catch (err) {
      console.error('Error al copiar:', err);
      avisar('error', 'No se pudo copiar al portapapeles.');
    }
  };

  const borrar = async (entryId) => {
    try {
      await eliminarEntrada(entryId);
      await recargar();
    } catch (err) {
      console.error(err);
      avisar('error', 'No se pudo eliminar.');
    }
  };

  /* ---------------- edición ---------------- */
  const iniciarEdicion = (entrada) => {
    edicion.cargarExistente(entrada);
    setEditandoId(entrada.id);
    setTextoEdicion(entrada.contenido || '');
    setJsonEdicion(entrada.contenido_json || null);
    snapshotRef.current = { html: entrada.contenido || '', json: entrada.contenido_json || null };
    autoguardadoRef.current = false;
  };

  const cerrarEdicion = () => {
    setEditandoId(null);
    setTextoEdicion('');
    setJsonEdicion(null);
    edicion.limpiar();
    autoguardadoRef.current = false;
  };

  const autoguardarEdicion = async (entradaId, html, json) => {
    autoguardadoRef.current = true;
    await actualizarEntrada(entradaId, { contenido: html, contenido_json: json });
  };

  const descartarEdicion = async (entrada) => {
    if (autoguardadoRef.current && snapshotRef.current) {
      try {
        await actualizarEntrada(entrada.id, {
          contenido: snapshotRef.current.html,
          contenido_json: snapshotRef.current.json,
        });
        await recargar();
      } catch (err) {
        console.error(err);
        avisar('error', 'No se pudo revertir el autoguardado.');
      }
    }
    cerrarEdicion();
  };

  const guardarEdicion = async (entrada) => {
    const esCodigo = entrada.estilo_tarjeta === 'codigo';
    const textoPlano = esCodigo ? textoEdicion.trim() : quitarEtiquetasHtml(textoEdicion);
    if (!textoPlano && !edicion.preview) {
      avisar('error', 'La nota no puede quedar vacía.');
      return;
    }
    try {
      const fd = new FormData();
      fd.append('contenido', textoEdicion);
      if (!esCodigo && jsonEdicion) fd.append('contenido_json', JSON.stringify(jsonEdicion));
      edicion.aFormData(fd, { esCodigo });

      await actualizarEntrada(entrada.id, fd);
      cerrarEdicion();
      await recargar();
      avisar('ok', 'Cambios guardados.');
    } catch (err) {
      console.error(err);
      avisar('error', 'No se pudo editar la entrada.');
    }
  };

  /* ---------------- returns tempranos ---------------- */
  if (cargando) {
    return (
      <p className="relative z-10 text-center text-sm text-slate-600 mt-20">Cargando tema...</p>
    );
  }

  if (errorCarga) {
    return (
      <div className="relative z-10 text-center mt-20 space-y-4 px-4 max-w-md mx-auto">
        <div className="p-6 rounded-3xl bg-white/90 border border-rose-200 shadow-sm space-y-3">
          <p className="text-sm font-medium text-rose-600">{errorCarga}</p>
          <button
            onClick={cargarTodo}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  if (!tema) {
    return (
      <div className="relative z-10 text-center mt-20 space-y-4 px-4">
        <p className="text-slate-600">No se encontró este tema.</p>
        <button
          onClick={() => navigate('/anillo')}
          className="px-5 py-2.5 rounded-2xl bg-violet-600 text-white text-sm font-medium cursor-pointer"
        >
          Volver al anillo
        </button>
      </div>
    );
  }

  const Icono = ICON_MAP[tema.icono] || BookOpen;
  const activoRecorte = recorteDe === 'nueva' ? nueva : recorteDe === 'edicion' ? edicion : null;
  const entradaPadre = respondiendoA ? entradas.find((e) => e.id === respondiendoA) : null;

  /* ---------------- render helpers ---------------- */
  const textoPreview = (est, html, opciones = {}) =>
    est === 'codigo' ? (
      <BloqueCodigo codigo={html} />
    ) : (
      <TextoEntrada estilo={est} html={html} color={tema.color_acento} {...opciones} />
    );

  const renderEdicion = (entrada) => {
    const esCodigo = entrada.estilo_tarjeta === 'codigo';
    return (
      <div className="space-y-3">
        {esCodigo ? (
          <textarea
            rows={5}
            value={textoEdicion}
            onChange={(e) => setTextoEdicion(e.target.value)}
            className="w-full p-3 rounded-xl bg-slate-50 border border-violet-300 focus:outline-none text-base sm:text-sm font-mono"
          />
        ) : (
          <EditorRico
            value={textoEdicion}
            onChange={(html, json) => {
              setTextoEdicion(html);
              setJsonEdicion(json);
            }}
            onAutoSave={(html, json) => autoguardarEdicion(entrada.id, html, json)}
            placeholder="Edita tu nota..."
          />
        )}

        {edicion.preview ? (
          <PanelImagen
            src={edicion.preview}
            cfg={edicion.cfg}
            onChange={edicion.cambiar}
            onRecortar={() => setRecorteDe('edicion')}
            onQuitar={edicion.quitar}
            esCodigo={esCodigo}
            html={textoEdicion}
            renderTexto={(h, o) => textoPreview(entrada.estilo_tarjeta, h, o)}
          />
        ) : (
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-100 text-slate-600 hover:bg-slate-200 transition cursor-pointer">
            <ImageIcon className="w-3.5 h-3.5" />
            Agregar foto
            <input
              type="file"
              accept={ACCEPT_IMAGEN}
              onChange={(e) => elegirArchivo(e, 'edicion')}
              className="hidden"
            />
          </label>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => descartarEdicion(entrada)}
            className="px-3 py-2 sm:py-1.5 rounded-xl text-xs font-medium bg-slate-100 text-slate-600 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => guardarEdicion(entrada)}
            className="px-4 py-2 sm:py-1.5 rounded-xl text-xs font-semibold bg-violet-600 text-white cursor-pointer"
          >
            Guardar
          </button>
        </div>
      </div>
    );
  };

  const renderContenido = (entrada) => {
    if (editandoId === entrada.id) return renderEdicion(entrada);

    const esCodigo = entrada.estilo_tarjeta === 'codigo';
    const renderTexto = (h, o) =>
      esCodigo ? (
        <BloqueCodigo
          codigo={h}
          copiado={copiadoId === entrada.id}
          onCopiar={() => copiarTexto(entrada.id, entrada.contenido, true)}
        />
      ) : (
        <TextoEntrada
          estilo={entrada.estilo_tarjeta}
          html={h}
          color={tema.color_acento}
          {...o}
        />
      );

    const cuerpo = entrada.imagen ? (
      <ComposicionImagen
        src={entrada.imagen}
        cfg={cfgDesdeEntrada(entrada)}
        html={entrada.contenido || ''}
        esCodigo={esCodigo}
        renderTexto={renderTexto}
      />
    ) : (
      renderTexto(entrada.contenido || '')
    );

    const modoEntrada = entrada.mode || entrada.icon_type || modosPorEntrada[entrada.id];

    return (
      <>
        {cuerpo}
        <SmartWidgetHost
          entradaId={entrada.id}
          html={entrada.contenido || ''}
          mode={modoEntrada}
          icono={tema.icono}
          colorAcento={tema.color_acento}
        />
      </>
    );
  };

  const renderAcciones = (entrada, { respuesta = false } = {}) => (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 text-slate-400 ${
        respuesta ? 'mt-3 pt-2 text-[11px]' : 'mt-4 pt-3 text-xs'
      }`}
    >
      <span>{fechaLocal(entrada.fecha_creacion)}</span>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() =>
            copiarTexto(entrada.id, entrada.contenido, entrada.estilo_tarjeta === 'codigo')
          }
          className="flex items-center gap-1 text-slate-500 hover:text-violet-600 transition cursor-pointer"
        >
          {copiadoId === entrada.id ? (
            <Check className="w-3.5 h-3.5 text-emerald-500" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
          <span>{copiadoId === entrada.id ? 'Copiado' : 'Copiar'}</span>
        </button>

        <button
          type="button"
          onClick={() => iniciarEdicion(entrada)}
          className="flex items-center gap-1 text-slate-500 hover:text-violet-600 transition cursor-pointer"
        >
          <Pencil className="w-3.5 h-3.5" />
          <span>Editar</span>
        </button>

        <BotonBorrar onConfirmar={() => borrar(entrada.id)} />

        {!respuesta && (
          <button
            type="button"
            onClick={() => iniciarRespuesta(entrada.id)}
            className="flex items-center gap-1 text-violet-600 font-semibold hover:underline cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Responder
          </button>
        )}
      </div>
    </div>
  );

  /* ---------------- UI ---------------- */
  return (
    <main className="relative z-10 max-w-3xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-8 flex-1 space-y-5 sm:space-y-6">
      <DefsFormasImagen />

      {/* Encabezado del tema */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white/85 backdrop-blur-sm sm:backdrop-blur-xl border border-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3 sm:gap-4">
          <div
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm"
            style={{ backgroundColor: `${tema.color_acento}22` }}
          >
            <Icono className="w-5 h-5 sm:w-6 sm:h-6" style={{ color: tema.color_acento }} />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 break-words">{tema.titulo}</h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              {tema.descripcion || 'Espacio de apuntes e hilos.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {tema.es_publico && (
            <>
              <button
                type="button"
                onClick={compartirHilo}
                className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-xs font-semibold text-sky-700 transition cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                Compartir
              </button>

              <button
                onClick={() => setComentariosAbiertos(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-violet-50 hover:bg-violet-100 border border-violet-200 text-xs font-semibold text-violet-700 transition cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Comentarios ({comentariosExternos.length})
              </button>
            </>
          )}

          {/* Exportar */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuExportar((v) => !v)}
              aria-expanded={menuExportar}
              aria-label="Exportar tema"
              className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-600 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Exportar</span>
            </button>
            {menuExportar && (
              <div className="absolute right-0 mt-1.5 w-36 rounded-2xl bg-white border border-violet-100 shadow-lg p-1.5 z-30">
                <button
                  type="button"
                  onClick={exportarMarkdown}
                  className="w-full text-left px-3 py-1.5 rounded-xl text-xs font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-700 cursor-pointer"
                >
                  Markdown (.md)
                </button>
                <button
                  type="button"
                  onClick={exportarJson}
                  className="w-full text-left px-3 py-1.5 rounded-xl text-xs font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-700 cursor-pointer"
                >
                  JSON (.json)
                </button>
              </div>
            )}
          </div>

          <button
            onClick={togglePublico}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-semibold border transition cursor-pointer ${
              tema.es_publico
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-slate-50 border-slate-200 text-slate-600'
            }`}
          >
            {tema.es_publico ? (
              <>
                <Globe className="w-3.5 h-3.5" />
                Público
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5" />
                Privado
              </>
            )}
          </button>

          <button
            onClick={() => navigate('/anillo')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white hover:bg-slate-50 border border-violet-200 text-xs font-semibold text-slate-700 shadow-sm transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Anillo
          </button>
        </div>
      </div>

      {/* Compositor */}
      <form
        ref={compositorRef}
        onSubmit={publicar}
        onKeyDown={manejarAtajosCompositor}
        className="p-3.5 sm:p-4 rounded-3xl bg-white/90 backdrop-blur-sm border border-violet-200/70 shadow-md space-y-3"
      >
        {respondiendoA && (
          <div className="flex items-center justify-between gap-3 text-xs text-violet-700 bg-violet-50 px-3 py-1.5 rounded-xl">
            <span className="truncate">
              Respondiendo a:{' '}
              {entradaPadre
                ? quitarEtiquetasHtml(entradaPadre.contenido).slice(0, 50) || 'una entrada con foto'
                : `#${respondiendoA}`}
            </span>
            <button
              type="button"
              onClick={() => setRespondiendoA(null)}
              className="font-semibold hover:underline cursor-pointer shrink-0"
            >
              Cancelar
            </button>
          </div>
        )}

        <EditorRico
          value={contenido}
          onChange={(html, json) => {
            setContenido(html);
            setContenidoJson(json);
          }}
          placeholder="Escribe una idea, apunte o reflexión..."
        />

        {nueva.preview && (
          <PanelImagen
            src={nueva.preview}
            cfg={nueva.cfg}
            onChange={nueva.cambiar}
            onRecortar={() => setRecorteDe('nueva')}
            onQuitar={nueva.limpiar}
            esCodigo={false}
            html={contenido}
            renderTexto={(h, o) => textoPreview('normal', h, o)}
          />
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-xl text-xs font-medium bg-slate-100 text-slate-600 hover:bg-slate-200 transition cursor-pointer">
              <ImageIcon className="w-3.5 h-3.5" />
              {nueva.preview ? 'Cambiar foto' : 'Foto'}
              <input
                type="file"
                accept={ACCEPT_IMAGEN}
                onChange={(e) => elegirArchivo(e, 'nueva')}
                className="hidden"
              />
            </label>

            <select
              value={modoNueva}
              onChange={(e) => setModoNueva(e.target.value)}
              aria-label="Modo de la tarjeta"
              className="px-2.5 py-2 sm:py-1.5 rounded-xl text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200 focus:outline-none focus:border-violet-400 cursor-pointer"
            >
              {Object.values(ICON_MODES).map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>

            <span className="hidden sm:inline text-[11px] text-slate-400">
              Ctrl + Enter para publicar
            </span>
          </div>

          <button
            type="submit"
            disabled={enviando}
            aria-busy={enviando}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 sm:py-2 rounded-2xl text-sm font-semibold text-white shadow-sm transition cursor-pointer disabled:opacity-60 hover:brightness-105"
            style={{ backgroundColor: tema.color_acento }}
          >
            <Send className="w-4 h-4" />
            {enviando ? 'Publicando...' : 'Publicar'}
          </button>
        </div>
      </form>

      {/* Buscador rápido dentro del tema */}
      {principales.length > 1 && (
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder={`Buscar en ${principales.length} entradas de este tema...`}
            className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-white/85 border border-violet-100 focus:outline-none focus:border-violet-400 text-sm sm:text-xs text-slate-700 shadow-sm"
          />
          {busqueda && (
            <button
              type="button"
              onClick={() => setBusqueda('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Feed de hilos propios */}
      <div className="space-y-4 sm:space-y-5 pb-10">
        {principales.length === 0 && (
          <div className="text-center py-10 rounded-3xl bg-white/60 border border-dashed border-violet-200 text-sm text-slate-500 px-4">
            Aún no hay entradas en este tema. ¡Escribe la primera arriba!
          </div>
        )}

        {principales.length > 0 && principalesFiltradas.length === 0 && (
          <div className="text-center py-10 rounded-3xl bg-white/60 border border-dashed border-violet-200 text-sm text-slate-500 px-4">
            No se encontraron entradas que coincidan con “{busqueda}”.
          </div>
        )}

        {principalesFiltradas.map((entrada) => {
          const respuestas = respuestasPor.get(entrada.id) || [];
          return (
            <div key={entrada.id} className="space-y-2.5">
              <div className="p-4 sm:p-5 rounded-3xl bg-white/95 border border-white shadow-sm">
                {renderContenido(entrada)}
                {editandoId !== entrada.id && renderAcciones(entrada)}
              </div>

              {respuestas.length > 0 && (
                <div className="ml-3 sm:ml-6 pl-3 sm:pl-5 border-l-2 border-violet-200/90 space-y-2.5">
                  {respuestas.map((resp) => (
                    <div
                      key={resp.id}
                      className="p-3.5 sm:p-4 rounded-2xl bg-white/90 border border-violet-100/80 shadow-sm"
                    >
                      {renderContenido(resp)}
                      {editandoId !== resp.id && renderAcciones(resp, { respuesta: true })}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Modal de recorte */}
      {activoRecorte?.original && (
        <ModalRecorteImagen
          imagenSrc={activoRecorte.original}
          onCancelar={() => setRecorteDe(null)}
          onAplicar={(archivo, vista) => {
            activoRecorte.aplicarRecorte(archivo, vista);
            setRecorteDe(null);
          }}
        />
      )}

      {/* Aviso flotante (esquina inferior derecha) */}
      {aviso &&
        createPortal(
          <div
            role="status"
            className={`fixed bottom-5 right-5 z-[10001] max-w-[calc(100vw-2.5rem)] break-words px-4 py-2.5 rounded-2xl text-xs font-semibold text-white shadow-lg ${
              aviso.tipo === 'error' ? 'bg-rose-600' : 'bg-slate-900'
            }`}
          >
            {aviso.texto}
          </div>,
          document.body
        )}

      {/* Drawer lateral de comentarios */}
      {tema.es_publico &&
        comentariosAbiertos &&
        createPortal(
          <>
            <div
              className="fixed inset-0 bg-slate-900/20 backdrop-blur-[2px] z-[9998]"
              onClick={() => setComentariosAbiertos(false)}
            />
            <aside
              role="dialog"
              aria-label="Comentarios externos"
              className="fixed top-0 right-0 h-dvh w-full max-w-sm bg-white/95 backdrop-blur-sm border-l border-violet-100 shadow-2xl z-[9999] p-5 sm:p-6 flex flex-col gap-4 overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-800">
                    Comentarios ({comentariosExternos.length})
                  </h3>
                  <p className="text-xs text-slate-500">Apartado externo separado de tu hilo.</p>
                </div>
                <button
                  onClick={() => setComentariosAbiertos(false)}
                  aria-label="Cerrar comentarios"
                  className="p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={publicarComentario} className="space-y-2">
                <input
                  type="text"
                  maxLength={40}
                  placeholder="Tu nombre (opcional)"
                  value={nombreVisitante}
                  onChange={(e) => setNombreVisitante(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-violet-200/70 focus:outline-none focus:border-violet-400 text-base sm:text-xs"
                />
                <textarea
                  rows={3}
                  placeholder="Deja un comentario sobre este tema..."
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  className="w-full p-3 rounded-2xl bg-white border border-violet-200/70 focus:outline-none focus:border-violet-400 text-base sm:text-xs resize-none"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold transition cursor-pointer"
                >
                  Comentar
                </button>
              </form>

              <div className="space-y-2.5 flex-1">
                {comentariosExternos.length === 0 && (
                  <p className="text-xs text-slate-400 text-center py-6">
                    Aún no hay comentarios externos.
                  </p>
                )}
                {comentariosExternos.map((c) => (
                  <div
                    key={c.id}
                    className="p-3.5 rounded-2xl bg-violet-50/60 border border-violet-100 space-y-1.5"
                  >
                    <p className="text-xs font-semibold text-violet-700">
                      {c.autor_nombre || 'Visitante'}
                    </p>
                    <p className="text-xs text-slate-700 whitespace-pre-wrap">{c.contenido}</p>
                    <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400">
                      <span>{fechaLocal(c.fecha_creacion)}</span>
                      <BotonBorrar onConfirmar={() => borrar(c.id)} conTexto />
                    </div>
                  </div>
                ))}
              </div>
            </aside>
          </>,
          document.body
        )}
    </main>
  );
}