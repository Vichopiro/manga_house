import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Estado from '../components/Estado.jsx';
import { ProductosApi } from '../api/services.js';
import { useCart } from '../context/CartContext.jsx';
import { formatoPrecio } from '../utils/format.js';

export default function ProductoDetalle() {
  const { id } = useParams();
  const { agregar } = useCart();
  const [producto, setProducto] = useState(null);
  const [relacionados, setRelacionados] = useState([]);
  const [cantidad, setCantidad] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    setCargando(true);
    setError('');
    setAviso('');
    setCantidad(1);
    ProductosApi.obtener(id)
      .then(async (p) => {
        setProducto(p);
        const lista = await ProductosApi.listar(p.categoriaId);
        setRelacionados(lista.filter((x) => x.id !== p.id).slice(0, 4));
      })
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, [id]);

  if (cargando || error) return <Estado cargando={cargando} error={error} />;

  const opciones = Array.from({ length: Math.min(producto.stock, 10) }, (_, i) => i + 1);

  const alAgregar = () => {
    agregar(producto, cantidad);
    setAviso('Producto añadido al carrito');
  };

  return (
    <div>
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/">Home</Link></li>
          <li className="breadcrumb-item"><Link to="/productos">{producto.categoria}</Link></li>
          <li className="breadcrumb-item active" aria-current="page">{producto.nombre}</li>
        </ol>
      </nav>
      <div className="row g-4">
        <div className="col-12 col-md-6">
          <img src={producto.imagen} alt={producto.nombre} className="img-fluid rounded detalle-img" />
        </div>
        <div className="col-12 col-md-6">
          <h2>{producto.nombre}</h2>
          <p className="fs-4 fw-bold">{formatoPrecio(producto.precio)}</p>
          <p>{producto.descripcion || 'Producto original para coleccionistas.'}</p>
          <p className="text-muted">Stock disponible: {producto.stock}</p>
          {producto.stock > 0 ? (
            <>
              <label htmlFor="cantidad" className="form-label">Cantidad</label>
              <select id="cantidad" className="form-select mb-3 w-auto" value={cantidad} onChange={(e) => setCantidad(Number(e.target.value))}>
                {opciones.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
              <button className="btn btn-primary w-100" onClick={alAgregar}>Añadir al carrito</button>
            </>
          ) : (
            <div className="alert alert-warning">Producto sin stock</div>
          )}
          {aviso && <div role="status" className="alert alert-success mt-3">{aviso}</div>}
        </div>
      </div>
      {relacionados.length > 0 && (
        <section className="mt-5">
          <h5>Productos relacionados</h5>
          <div className="row g-3">
            {relacionados.map((r) => (
              <div className="col-6 col-md-3" key={r.id}>
                <Link to={`/productos/${r.id}`} className="text-decoration-none text-dark">
                  <img src={r.imagen} alt={r.nombre} className="img-fluid rounded relacionado-img" />
                  <small className="d-block mt-1">{r.nombre}</small>
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
