import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LoginForm from '../components/LoginForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const alIngresar = async ({ email, password }) => {
    setError('');
    setEnviando(true);
    try {
      const u = await login(email, password);
      navigate(u.rol === 'CLIENTE' ? '/' : '/admin');
    } catch (e) {
      setError(e.status === 401 ? 'Correo o contraseña incorrectos' : e.message);
      setEnviando(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-md-6 col-lg-5 text-center">
        <img src="/img/onepiece.webp" alt="Logo Manga House" className="logo-login mb-2" />
        <h3 className="mb-3">Manga House</h3>
        <div className="text-start">
          <LoginForm onLogin={alIngresar} errorServidor={error} enviando={enviando} />
        </div>
        <p className="mt-3">¿No tienes cuenta? <Link to="/registro">Regístrate</Link></p>
      </div>
    </div>
  );
}
