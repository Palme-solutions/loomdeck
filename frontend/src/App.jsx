import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { PERFIL_DEFAULT } from './constants/temaConfig';
import FondoAtardecer from './components/FondoAtardecer';
import Navbar from './components/NavBar';
import InicioPage from './pages/InicioPage';
import AnilloPage from './pages/AnilloPage';
import TemaPage from './pages/TemaPage';
import PerfilPage from './pages/PerfilPage';
import GestionTemasPage from './pages/GestionTemasPage';
import LoginPage from './pages/LoginPage';
import TemaPublicoPage from './pages/TemaPublicoPage';

function App() {
  const location = useLocation();
  const enLogin = location.pathname === '/login';

  const [perfil, setPerfil] = useState(() => {
    try {
      return {
        ...PERFIL_DEFAULT,
        ...JSON.parse(localStorage.getItem('loomdeck_perfil') || '{}'),
      };
    } catch {
      return PERFIL_DEFAULT;
    }
  });

  useEffect(() => {
    localStorage.setItem('loomdeck_perfil', JSON.stringify(perfil));
  }, [perfil]);

  return (
    <div
      className="min-h-screen relative overflow-x-hidden text-slate-800 flex flex-col"
      style={{
        background:
          'linear-gradient(135deg, #eadfff 0%, #f6e4f4 45%, #ddeafe 100%)',
      }}
    >
      <FondoAtardecer />
      {!enLogin && <Navbar perfil={perfil} />}

      <Routes>
        <Route path="/login" element={<LoginPage setPerfil={setPerfil} />} />
        <Route path="/" element={<InicioPage perfil={perfil} />} />
        <Route path="/anillo" element={<AnilloPage />} />
        <Route path="/tema/:slug" element={<TemaPage />} />
        <Route path="/p/:slug" element={<TemaPublicoPage />} />
        <Route path="/temas/gestionar" element={<GestionTemasPage />} />
        <Route
          path="/perfil"
          element={<PerfilPage perfil={perfil} setPerfil={setPerfil} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;