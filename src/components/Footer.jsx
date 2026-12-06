import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-dark text-light mt-5 py-4">
      <div className="container d-flex flex-column flex-md-row justify-content-between gap-3">
        <div>
          <strong>Manga House</strong>
          <p className="mb-0 small">Mangas, figuras y accesorios para coleccionistas.</p>
          <p className="mb-0 small">San Joaquín, Santiago · contacto@mangahouse.cl</p>
        </div>
        <ul className="list-inline mb-0">
          <li className="list-inline-item"><Link className="link-light" to="/productos">Productos</Link></li>
          <li className="list-inline-item"><Link className="link-light" to="/blogs">Blogs</Link></li>
          <li className="list-inline-item"><Link className="link-light" to="/contacto">Contacto</Link></li>
        </ul>
        <small>© 2026 Manga House. Proyecto DSY1104 Duoc UC.</small>
      </div>
    </footer>
  );
}
