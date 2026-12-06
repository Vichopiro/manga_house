import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function NavBar() {
  const { usuario, logout, esStaff } = useAuth();
  const { cantidad } = useCart();
  const clase = ({ isActive }) => 'nav-link' + (isActive ? ' active' : '');

  return (
    <header>
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container">
        <Link className="navbar-brand" to="/">Manga House</Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#menu"
          aria-controls="menu"
          aria-label="Abrir menú"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="menu">
          <ul className="navbar-nav me-auto">
            <li className="nav-item"><NavLink className={clase} to="/" end>Home</NavLink></li>
            <li className="nav-item"><NavLink className={clase} to="/productos">Productos</NavLink></li>
            <li className="nav-item"><NavLink className={clase} to="/nosotros">Nosotros</NavLink></li>
            <li className="nav-item"><NavLink className={clase} to="/blogs">Blogs</NavLink></li>
            <li className="nav-item"><NavLink className={clase} to="/contacto">Contacto</NavLink></li>
            {esStaff && <li className="nav-item"><NavLink className={clase} to="/admin">Admin</NavLink></li>}
          </ul>
          {usuario ? (
            <>
              <span className="navbar-text me-3" data-testid="saludo">Hola, {usuario.nombre} ({usuario.rol})</span>
              <button className="btn btn-outline-light me-2" onClick={logout}>Cerrar sesión</button>
            </>
          ) : (
            <>
              <Link className="btn btn-outline-light me-2" to="/login">Iniciar sesión</Link>
              <Link className="btn btn-outline-light me-2" to="/registro">Registrarse</Link>
            </>
          )}
          <Link className="btn btn-success" to="/carrito">Carrito ({cantidad})</Link>
        </div>
      </div>
    </nav>
    </header>
  );
}
