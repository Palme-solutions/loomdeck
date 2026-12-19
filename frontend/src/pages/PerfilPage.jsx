import { useNavigate } from 'react-router-dom';
import { LogOut, SlidersHorizontal, Mail, Sparkles } from 'lucide-react';

export default function PerfilPage({ perfil, setPerfil }) {
  const navigate = useNavigate();

  const cerrarSesion = () => {
    localStorage.removeItem('loomdeck_access');
    localStorage.removeItem('loomdeck_refresh');
    navigate('/login');
  };

  return (
    <main className="relative z-10 max-w-2xl w-full mx-auto px-6 py-10 flex-1 space-y-6">
      <div className="p-7 rounded-3xl bg-white/85 backdrop-blur-xl border border-white shadow-sm space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-200 via-fuchsia-100 to-sky-100 shadow-inner flex items-center justify-center text-3xl">
            {perfil.emoji}
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{perfil.nombre}</h1>
            <p className="text-sm text-slate-500">{perfil.bio}</p>
            {perfil.email && (
              <p className="inline-flex items-center gap-1 text-xs text-violet-600 mt-1">
                <Mail className="w-3.5 h-3.5" />
                {perfil.email}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-4 pt-2 border-t border-slate-100">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Nombre visible
              </label>
              <input
                type="text"
                value={perfil.nombre}
                onChange={(e) =>
                  setPerfil((p) => ({ ...p, nombre: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:border-violet-400 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Avatar (emoji)
              </label>
              <input
                type="text"
                maxLength={2}
                value={perfil.emoji}
                onChange={(e) =>
                  setPerfil((p) => ({ ...p, emoji: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:border-violet-400 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Biografía / frase
            </label>
            <textarea
              rows={2}
              value={perfil.bio}
              onChange={(e) =>
                setPerfil((p) => ({ ...p, bio: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:border-violet-400 text-sm resize-none"
            />
          </div>

          <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
            <Sparkles className="w-3.5 h-3.5" />
            Los cambios de perfil se guardan automáticamente en este navegador.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
          <button
            onClick={() => navigate('/temas/gestionar')}
            className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-violet-50 hover:bg-violet-100 text-violet-700 text-xs font-semibold transition cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Ir a gestionar temas
          </button>

          <button
            onClick={cerrarSesion}
            className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Cerrar sesión
          </button>
        </div>
      </div>
    </main>
  );
}