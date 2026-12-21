import { useEffect, useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { TextStyle } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import FontFamily from '@tiptap/extension-font-family';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Quote,
  Code,
  FileCode2,
  Highlighter,
  Eraser,
  SlidersHorizontal,
  Check,
  Loader2,
} from 'lucide-react';

const COLORES_RAPIDOS = [
  '#1e293b',
  '#dc2626',
  '#6d28d9',
  '#be185d',
  '#0369a1',
  '#047857',
  '#b45309',
];

const RESALTADOS = [
  { label: 'Amarillo', color: '#fef08a' },
  { label: 'Lavanda', color: '#e9d5ff' },
  { label: 'Menta', color: '#bbf7d0' },
  { label: 'Rosa', color: '#fbcfe8' },
  { label: 'Cielo', color: '#bae6fd' },
];

export default function EditorRico({
  value = '',
  onChange,
  onAutoSave,
  debounceMs = 900,
  placeholder = 'Escribe una idea, apunte o reflexión...',
}) {
  const [modoAvanzado, setModoAvanzado] = useState(false);
  const [estadoGuardado, setEstadoGuardado] = useState('idle'); // 'idle' | 'saving' | 'saved'
  const [, setTick] = useState(0); // fuerza re-render instantáneo al tocar botones o mover el cursor
  const timerRef = useRef(null);
  const primerRenderRef = useRef(true);

  const editor = useEditor({
    extensions: [
      StarterKit,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      FontFamily,
    ],
    content: value,
    editorProps: {
      attributes: {
        class:
          'min-h-[96px] max-h-[340px] overflow-y-auto w-full p-3.5 rounded-2xl bg-white/95 border border-slate-200 focus:outline-none focus:border-violet-400 text-sm sm:text-[15px] leading-relaxed text-slate-800 prose prose-sm max-w-none ' +
          '[&_blockquote]:border-l-4 [&_blockquote]:border-violet-400 [&_blockquote]:pl-3 [&_blockquote]:py-1 [&_blockquote]:my-2 [&_blockquote]:italic [&_blockquote]:text-slate-600 [&_blockquote]:bg-violet-50/50 [&_blockquote]:rounded-r-xl ' +
          '[&_code]:bg-slate-100 [&_code]:text-violet-700 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded-md [&_code]:font-mono [&_code]:text-[0.88em] [&_code]:not-italic ' +
          '[&_pre]:bg-[#0f172a] [&_pre]:text-slate-100 [&_pre]:p-3 [&_pre]:rounded-xl [&_pre]:overflow-x-auto [&_pre]:my-2 [&_pre]:not-italic [&_pre_code]:bg-transparent [&_pre_code]:text-inherit [&_pre_code]:p-0',
        'data-placeholder': placeholder,
      },
    },
    onTransaction: () => {
      setTick((t) => t + 1);
    },
    onUpdate: ({ editor: ed }) => {
      const html = ed.getHTML();
      const json = ed.getJSON();
      onChange?.(html, json);

      if (onAutoSave && !primerRenderRef.current) {
        setEstadoGuardado('saving');
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(async () => {
          try {
            await onAutoSave(html, json);
            setEstadoGuardado('saved');
          } catch {
            setEstadoGuardado('idle');
          }
        }, debounceMs);
      }
      primerRenderRef.current = false;
    },
  });

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  useEffect(() => {
    if (!editor) return;
    if (!value && editor.getHTML() !== '<p></p>') {
      editor.commands.clearContent();
      setEstadoGuardado('idle');
    }
  }, [value, editor]);

  if (!editor) return null;

  const btnBase = (activo) =>
    `p-1.5 rounded-lg transition cursor-pointer ${
      activo
        ? 'bg-violet-600 text-white shadow-sm'
        : 'text-slate-600 hover:bg-violet-50 hover:text-violet-700'
    }`;

  return (
    <div className="space-y-2">
      <div className="pb-2 border-b border-slate-100 space-y-2">
        {/* Fila 1: Controles principales + botón Avanzada siempre anclado a la derecha */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              title="Negrita"
              onClick={() => editor.chain().focus().toggleBold().run()}
              className={btnBase(editor.isActive('bold'))}
            >
              <Bold className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              title="Cursiva"
              onClick={() => editor.chain().focus().toggleItalic().run()}
              className={btnBase(editor.isActive('italic'))}
            >
              <Italic className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              title="Subrayado"
              onClick={() => editor.chain().focus().toggleUnderline().run()}
              className={btnBase(editor.isActive('underline'))}
            >
              <UnderlineIcon className="w-3.5 h-3.5" />
            </button>

            <span className="w-px h-4 bg-slate-200 mx-0.5" />

            <button
              type="button"
              title="Cita (solo el párrafo seleccionado)"
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                editor.isActive('blockquote')
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-violet-50 hover:text-violet-700'
              }`}
            >
              <Quote className="w-3.5 h-3.5" />
              <span>Cita</span>
            </button>

            <button
              type="button"
              title="Código en línea"
              onClick={() => editor.chain().focus().toggleCode().run()}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                editor.isActive('code')
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-violet-50 hover:text-violet-700'
              }`}
            >
              <Code className="w-3.5 h-3.5" />
              <span>Código</span>
            </button>

            <button
              type="button"
              title="Bloque de código"
              onClick={() => editor.chain().focus().toggleCodeBlock().run()}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                editor.isActive('codeBlock')
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-violet-50 hover:text-violet-700'
              }`}
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span>Bloque</span>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {estadoGuardado === 'saving' && (
              <span className="inline-flex items-center gap-1 text-[11px] text-amber-600 font-medium">
                <Loader2 className="w-3 h-3 animate-spin" />
                Guardando…
              </span>
            )}
            {estadoGuardado === 'saved' && (
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
                <Check className="w-3 h-3" />
                Guardado
              </span>
            )}

            <button
              type="button"
              onClick={() => setModoAvanzado((v) => !v)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold border transition cursor-pointer ${
                modoAvanzado
                  ? 'bg-violet-50 border-violet-200 text-violet-700'
                  : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-700'
              }`}
            >
              <SlidersHorizontal className="w-3 h-3" />
              {modoAvanzado ? 'Avanzada' : 'Básica'}
            </button>
          </div>
        </div>

        {/* Fila 2: Herramientas avanzadas en su propia línea ordenada */}
        {modoAvanzado && (
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100/90">
            <button
              type="button"
              title="Tachado"
              onClick={() => editor.chain().focus().toggleStrike().run()}
              className={btnBase(editor.isActive('strike'))}
            >
              <Strikethrough className="w-3.5 h-3.5" />
            </button>

            <span className="w-px h-4 bg-slate-200 mx-0.5" />

            <select
              value={editor.getAttributes('textStyle').fontFamily || ''}
              onChange={(e) => {
                const fam = e.target.value;
                if (!fam) {
                  editor.chain().focus().unsetFontFamily().run();
                } else {
                  editor.chain().focus().setFontFamily(fam).run();
                }
              }}
              className="text-xs px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700"
            >
              <option value="">Sans</option>
              <option value="Georgia, serif">Serif</option>
              <option value="'Fira Code', ui-monospace, monospace">Mono</option>
            </select>

            <span className="w-px h-4 bg-slate-200 mx-0.5" />

            <div className="flex items-center gap-1">
              {COLORES_RAPIDOS.map((c) => (
                <button
                  key={c}
                  type="button"
                  title={`Color ${c}`}
                  onClick={() => editor.chain().focus().setColor(c).run()}
                  className={`w-4.5 h-4.5 rounded-full cursor-pointer transition border border-white shadow-sm ${
                    editor.getAttributes('textStyle').color === c
                      ? 'ring-2 ring-offset-1 ring-violet-400 scale-110'
                      : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}

              <label
                title="Color personalizado"
                className="w-5 h-5 rounded-full border border-slate-300 overflow-hidden cursor-pointer flex items-center justify-center bg-gradient-to-tr from-rose-400 via-amber-300 to-sky-400"
              >
                <input
                  type="color"
                  onChange={(e) =>
                    editor.chain().focus().setColor(e.target.value).run()
                  }
                  className="opacity-0 w-0 h-0"
                />
              </label>
            </div>

            <span className="w-px h-4 bg-slate-200 mx-0.5" />

            <div className="flex items-center gap-1">
              <Highlighter className="w-3.5 h-3.5 text-slate-400 mr-0.5" />
              {RESALTADOS.map((r) => (
                <button
                  key={r.color}
                  type="button"
                  title={`Resaltar ${r.label}`}
                  onClick={() =>
                    editor
                      .chain()
                      .focus()
                      .toggleHighlight({ color: r.color })
                      .run()
                  }
                  className="w-4 h-4 rounded border border-slate-200 cursor-pointer hover:scale-110 transition"
                  style={{ backgroundColor: r.color }}
                />
              ))}
            </div>

            <button
              type="button"
              title="Quitar formato"
              onClick={() =>
                editor.chain().focus().unsetAllMarks().clearNodes().run()
              }
              className="p-1.5 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer ml-auto"
            >
              <Eraser className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      <div>
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}