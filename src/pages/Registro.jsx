import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import RegisterForm from '../components/RegisterForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Registro() {
  const { registrar } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const alRegistrar = async (datos) => {
    setError('');
    setEnviando(true);
    try {
      await registrar(datos.nombre, datos.email, datos.password);
      navigate('/');
    } catch (e) {
      const detalle = e.errores && e.errores.length ? ': ' + e.errores.join(', ') : '';
      setError(e.message + detalle);
      setEnviando(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-md-8 col-lg-6">
        <RegisterForm onRegister={alRegistrar} errorServidor={error} enviando={enviando} />
      </div>
    </div>
  );
}
