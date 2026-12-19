import { useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import Cropper from 'react-easy-crop';
import { RotateCw, X, Check, ZoomIn } from 'lucide-react';

const PROPORCIONES = [
  { id: 'libre', label: 'Libre', valor: null },
  { id: '1:1', label: '1:1', valor: 1 },
  { id: '4:3', label: '4:3', valor: 4 / 3 },
  { id: '16:9', label: '16:9', valor: 16 / 9 },
];

async function crearImagenRecortada(imageSrc, pixelCrop, rotacion = 0) {
  const image = await new Promise((resolve, reject) => {
    const img = new Image();
    img.addEventListener('load', () => resolve(img));
    img.addEventListener('error', (err) => reject(err));
    img.setAttribute('crossOrigin', 'anonymous');
    img.src = imageSrc;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const rad = (rotacion * Math.PI) / 180;
  const sin = Math.abs(Math.sin(rad));
  const cos = Math.abs(Math.cos(rad));
  const bBoxWidth = image.width * cos + image.height * sin;
  const bBoxHeight = image.width * sin + image.height * cos;

  canvas.width = bBoxWidth;
  canvas.height = bBoxHeight;

  ctx.translate(bBoxWidth / 2, bBoxHeight / 2);
  ctx.rotate(rad);
  ctx.translate(-image.width / 2, -image.height / 2);
  ctx.drawImage(image, 0, 0);

  const croppedCanvas = document.createElement('canvas');
  const croppedCtx = croppedCanvas.getContext('2d');
  if (!croppedCtx) return null;

  croppedCanvas.width = pixelCrop.width;
  croppedCanvas.height = pixelCrop.height;

  croppedCtx.drawImage(
    canvas,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );

  return new Promise((resolve) => {
    croppedCanvas.toBlob(
      (blob) => {
        if (!blob) return resolve(null);
        const file = new File([blob], `loomdeck-${Date.now()}.jpg`, {
          type: 'image/jpeg',
        });
        resolve({
          file,
          previewUrl: URL.createObjectURL(blob),
        });
      },
      'image/jpeg',
      0.92
    );
  });
}

export default function ModalRecorteImagen({ imagenSrc, onCancelar, onAplicar }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotacion, setRotacion] = useState(0);
  const [aspecto, setAspecto] = useState(4 / 3);
  const [areaPixels, setAreaPixels] = useState(null);
  const [procesando, setProcesando] = useState(false);

  const onCropComplete = useCallback((_, croppedAreaPixels) => {
    setAreaPixels(croppedAreaPixels);
  }, []);

  const aplicarRecorte = async () => {
    if (!areaPixels) return;
    setProcesando(true);
    try {
      const resultado = await crearImagenRecortada(
        imagenSrc,
        areaPixels,
        rotacion
      );
      if (resultado) {
        onAplicar(resultado.file, resultado.previewUrl);
      }
    } catch (err) {
      console.error('Error al recortar imagen:', err);
      alert('No se pudo recortar la imagen.');
    } finally {
      setProcesando(false);
    }
  };

  return createPortal(
    <>
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[9998]"
        onClick={onCancelar}
      />
      <div className="fixed inset-0 flex items-center justify-center p-4 z-[9999] pointer-events-none">
        <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-violet-100 overflow-hidden pointer-events-auto flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Editar y recortar imagen
              </h3>
              <p className="text-xs text-slate-500">
                Arrastra para encuadrar, ajusta el zoom o rota la foto.
              </p>
            </div>
            <button
              type="button"
              onClick={onCancelar}
              className="p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Área de recorte */}
          <div className="relative w-full h-[360px] sm:h-[420px] bg-slate-900">
            <Cropper
              image={imagenSrc}
              crop={crop}
              zoom={zoom}
              rotation={rotacion}
              aspect={aspecto || undefined}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onRotationChange={setRotacion}
              onCropComplete={onCropComplete}
            />
          </div>

          {/* Controles */}
          <div className="p-5 space-y-4 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Proporciones */}
              <div className="flex items-center gap-1.5">
                {PROPORCIONES.map((p) => {
                  const activo = aspecto === p.valor;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setAspecto(p.valor)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                        activo
                          ? 'bg-violet-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>

              {/* Zoom y rotación */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 text-xs text-slate-600">
                  <ZoomIn className="w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-24 accent-violet-600"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setRotacion((r) => (r + 90) % 360)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  90°
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onCancelar}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={aplicarRecorte}
                disabled={procesando}
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold shadow-sm transition cursor-pointer disabled:opacity-60"
              >
                <Check className="w-3.5 h-3.5" />
                {procesando ? 'Recortando...' : 'Aplicar recorte'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}