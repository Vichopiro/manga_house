import { Link } from 'react-router-dom';
import { formatoPrecio } from '../utils/format.js';

export default function ProductCard({ producto, onAdd }) {
  const sinStock = producto.stock <= 0;
  return (
    <div className="card h-100 shadow-sm">
      {producto.imagen ? (
        <img src={producto.imagen} alt={producto.nombre} className="card-img-top product-img" />
      ) : (
        <div className="placeholder-img">{producto.categoria}</div>
      )}
      <div className="card-body d-flex flex-column">
        <h5 className="card-title">
          <Link to={`/productos/${producto.id}`} className="text-decoration-none text-dark">{producto.nombre}</Link>
        </h5>
        <p className="text-muted mb-1">{producto.categoria}</p>
        <p className="fw-bold mb-3">{formatoPrecio(producto.precio)}</p>
        <button className="btn btn-dark mt-auto" onClick={() => onAdd(producto)} disabled={sinStock}>
          {sinStock ? 'Sin stock' : 'Añadir'}
        </button>
      </div>
    </div>
  );
}
