import { useCallback, useEffect, useRef, useState } from 'react';
import { CFG_BASE, cfgDesdeEntrada, cfgParaServidor } from '../constants/imagenLayouts';

/**
 * Estado de UNA imagen adjunta (archivo, vista previa, configuración visual).
 * Se usa dos veces en TemaPage: una para el compositor y otra para la edición,
 * en vez de duplicar 12 useState. También libera los blob: URLs (antes se filtraban).
 */
export default function useImagenAdjunta() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [original, setOriginal] = useState(null); // lo que ve el modal de recorte
  const [cfg, setCfg] = useState(CFG_BASE);
  const [eliminada, setEliminada] = useState(false); // solo importa al editar
  const blobs = useRef(new Set());

  const registrar = useCallback((url) => {
    if (url && url.startsWith('blob:')) blobs.current.add(url);
    return url;
  }, []);

  const soltarBlobs = useCallback(() => {
    blobs.current.forEach((u) => URL.revokeObjectURL(u));
    blobs.current.clear();
  }, []);

  useEffect(() => soltarBlobs, [soltarBlobs]);

  const seleccionar = useCallback(
    (archivo) => {
      soltarBlobs();
      const url = registrar(URL.createObjectURL(archivo));
      setFile(archivo);
      setPreview(url);
      setOriginal(url);
      setEliminada(false);
    },
    [registrar, soltarBlobs]
  );

  const aplicarRecorte = useCallback(
    (archivo, url) => {
      registrar(url);
      setFile(archivo);
      setPreview(url);
      setEliminada(false);
    },
    [registrar]
  );

  const cargarExistente = useCallback(
    (entrada) => {
      soltarBlobs();
      setFile(null);
      setPreview(entrada.imagen || null);
      setOriginal(entrada.imagen || null);
      setEliminada(false);
      setCfg(cfgDesdeEntrada(entrada));
    },
    [soltarBlobs]
  );

  const quitar = useCallback(() => {
    soltarBlobs();
    setFile(null);
    setPreview(null);
    setOriginal(null);
    setEliminada(true);
  }, [soltarBlobs]);

  const limpiar = useCallback(() => {
    soltarBlobs();
    setFile(null);
    setPreview(null);
    setOriginal(null);
    setEliminada(false);
    setCfg(CFG_BASE);
  }, [soltarBlobs]);

  const cambiar = useCallback((patch) => setCfg((c) => ({ ...c, ...patch })), []);

  /** Agrega al FormData la imagen y toda su configuración. */
 const aFormData = useCallback(
    (fd, { esCodigo = false } = {}) => {
      if (file) fd.append('imagen', file);
      else if (eliminada) fd.append('imagen', '');
      if (preview) {
        Object.entries(cfgParaServidor(cfg, esCodigo)).forEach(([k, v]) => {
          fd.append(
            k,
            typeof v === 'object' && v !== null ? JSON.stringify(v) : v
          );
        });
      }
    },
    [file, eliminada, preview, cfg]
  );
  return {
    file,
    preview,
    original,
    cfg,
    eliminada,
    seleccionar,
    aplicarRecorte,
    cargarExistente,
    quitar,
    limpiar,
    cambiar,
    aFormData,
  };
}