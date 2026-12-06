import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ roles, children }) {
  const { usuario, cargando } = useAuth();
  if (cargando) return <p className="text-center">Cargando sesión...</p>;
  if (!usuario) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(usuario.rol)) {
    return <div role="alert" className="alert alert-danger">No tienes permisos para ver esta página.</div>;
  }
  return children;
}
