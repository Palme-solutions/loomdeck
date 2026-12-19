import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, LogIn, UserPlus } from 'lucide-react';
import { loginUsuario, registrarUsuario, getMe } from '../api';

export default function LoginPage({ setPerfil }) {
  const navigate = useNavigate();
  const [modo, setModo] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      let res;
      if (modo === 'register') {
        res = await registrarUsuario({ username, email, password });
      } else {
        res = await loginUsuario({ username, password });
      }

      localStorage.setItem('loomdeck_access', res.data.access);
      localStorage.setItem('loomdeck_refresh', res.data.refresh);

      const meRes = await getMe();
      setPerfil((prev) => ({
        ...prev,
        nombre: meRes.data.username,
        email: meRes.data.email || '',
      }));

      navigate('/');
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.response?.data?.detail ||
        'Credenciales inválidas o error de conexión.';
      setError(msg);
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-md w-full p-8 rounded-3xl bg-white/85 backdrop-blur-xl border border-white shadow-xl space-y-6"
      >
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-50 border border-violet-200/80 text-xs font-semibold text-violet-700">
            <Sparkles className="w-3.5 h-3.5" />
            LoomDeck
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {modo === 'login' ? 'Inicia sesión' : 'Crea tu cuenta'}
          </h1>
          <p className="text-sm text-slate-500">
            {modo === 'login'
              ? 'Accede a tu anillo de temas y tus hilos.'
              : 'Empieza a organizar tus notas en hilos.'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-violet-50/80">
          <button
            type="button"
            onClick={() => {
              setModo('login');
              setError('');
            }}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              modo === 'login'
                ? 'bg-white text-violet-700 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            Entrar
          </button>
          <button
            type="button"
            onClick={() => {
              setModo('register');
              setError('');
            }}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              modo === 'register'
                ? 'bg-white text-violet-700 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            Registrarse
          </button>
        </div>

        <form onSubmit={enviar} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Usuario
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="tu_usuario"
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:border-violet-400 text-sm"
            />
          </div>

          {modo === 'register' && (
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Correo (opcional)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:border-violet-400 text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Contraseña
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:border-violet-400 text-sm"
            />
          </div>

          {error && (
            <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={cargando}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-500 hover:brightness-105 text-white font-semibold text-sm shadow-lg shadow-violet-300/40 transition cursor-pointer disabled:opacity-60"
          >
            {cargando
              ? 'Cargando...'
              : modo === 'login'
              ? 'Entrar a mi espacio'
              : 'Crear cuenta'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </motion.div>
    </main>
  );
}