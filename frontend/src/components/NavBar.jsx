import { useState, useRef, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Home, Layers, User, SlidersHorizontal, ChevronDown } from 'lucide-react';

export default function Navbar({ perfil }) {
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const cerrarSiAfuera = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuAbierto(false);
      }
    };
    document.addEventListener('mousedown', cerrarSiAfuera);
    return () => document.removeEventListener('mousedown', cerrarSiAfuera);
  }, []);

  const linkClass = ({ isActive }) =>
    `flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-sm font-medium transition ${
      isActive
        ? 'bg-violet-600 text-white shadow-sm'
        : 'text-slate-700 hover:bg-white/80'
    }`;

  return (
    <header className="relative z-30 max-w-6xl w-full mx-auto px-6 pt-6 flex items-center justify-between gap-4">
      <Link
        to="/anillo"
        className="text-2xl font-bold tracking-tight bg-gradient-to-r from-violet-600 via-fuchsia-500 to-sky-500 bg-clip-text text-transparent"
      >
        LoomDeck
      </Link>

      <nav className="flex items-center gap-2 bg-white/60 backdrop-blur-md p-1.5 rounded-2xl border border-white/80 shadow-sm">
        <NavLink to="/" end className={linkClass}>
          <Home className="w-4 h-4" />
          <span className="hidden sm:inline">Inicio</span>
        </NavLink>
        <NavLink to="/anillo" className={linkClass}>
          <Layers className="w-4 h-4" />
          <span className="hidden sm:inline">Anillo</span>
        </NavLink>

        {/* Menú desplegable de Perfil */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuAbierto((v) => !v)}
            className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-2xl bg-white/85 hover:bg-white border border-violet-100 text-sm font-medium text-slate-700 transition cursor-pointer"
          >
            <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-violet-200 via-fuchsia-100 to-sky-100 flex items-center justify-center text-sm">
              {perfil.emoji}
            </span>
            <span className="hidden sm:inline">{perfil.nombre}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          </button>

          {menuAbierto && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white/95 backdrop-blur-xl border border-violet-100 shadow-xl p-2 space-y-1 z-50">
              <div className="px-3 py-2 border-b border-slate-100 mb-1">
                <p className="text-sm font-bold text-slate-800 truncate">
                  {perfil.nombre}
                </p>
                <p className="text-xs text-slate-500 truncate">{perfil.bio}</p>
              </div>

              <button
                onClick={() => {
                  setMenuAbierto(false);
                  navigate('/perfil');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-700 hover:bg-violet-50 hover:text-violet-700 transition cursor-pointer"
              >
                <User className="w-4 h-4" />
                Mi perfil
              </button>

              <button
                onClick={() => {
                  setMenuAbierto(false);
                  navigate('/temas/gestionar');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-700 hover:bg-violet-50 hover:text-violet-700 transition cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Gestionar temas
              </button>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}