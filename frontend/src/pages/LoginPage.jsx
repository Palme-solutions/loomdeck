import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GoogleLogin } from '@react-oauth/google';
import { Sparkles, ArrowRight, LogIn, UserPlus } from 'lucide-react';
import api, { loginUsuario, registrarUsuario, getMe } from '../api';

export default function LoginPage({ setPerfil }) {
  const navigate = useNavigate();
  const [modo, setModo] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const finalizarSesion = async (access, refresh) => {
    localStorage.setItem('loomdeck_access', access);
    localStorage.setItem('loomdeck_refresh', refresh);

    const meRes = await getMe();
    setPerfil((prev) => ({
      ...prev,
      nombre: meRes.data.username,
      email: meRes.data.email || '',
    }));

    navigate('/');
  };

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      const res =
        modo === 'register'
          ? await registrarUsuario({ username, email, password })
          : await loginUsuario({ username, password });

      await finalizarSesion(res.data.access, res.data.refresh);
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

  const loginConGoogle = async (credentialResponse) => {
    setError('');
    setCargando(true);
    try {
      const res = await api.post('/auth/google/', {
        credential: credentialResponse.credential,
      });
      await finalizarSesion(res.data.access, res.data.refresh);
    } catch (err) {
      const msg =
        err.response?.data?.detail ||
        'No se pudo iniciar sesión con Google.';
      setError(msg);
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-10 sm:py-12">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-md w-full p-6 sm:p-8 rounded-3xl bg-white/85 backdrop-blur-xl border border-white shadow-xl space-y-6"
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

        {/* Botón de Google */}
        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={loginConGoogle}
            onError={() => setError('No se pudo iniciar sesión con Google.')}
            shape="pill"
            size="large"
            text={modo === 'login' ? 'continue_with' : 'signup_with'}
            width="300"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
            o con tu cuenta
          </span>
          <div className="h-px flex-1 bg-slate-200" />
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
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:border-violet-400 text-base sm:text-sm"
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
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:border-violet-400 text-base sm:text-sm"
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
              minLength={modo === 'register' ? 10 : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:border-violet-400 text-base sm:text-sm"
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