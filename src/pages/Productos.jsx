import { useEffect, useState } from 'react';
import ProductList from '../components/ProductList.jsx';
import Estado from '../components/Estado.jsx';
import { ProductosApi, CategoriasApi } from '../api/services.js';
import { useCart } from '../context/CartContext.jsx';

export default function Productos() {
  const { agregar } = useCart();
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    Promise.all([ProductosApi.listar(), CategoriasApi.listar()])
      .then(([prods, cats]) => {
        setProductos(prods);
        setCategorias(cats);
      })
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  const filtrados = productos.filter(
    (p) =>
      p.nombre.toLowerCase().includes(busqueda.toLowerCase()) &&
      (!categoria || String(p.categoriaId) === categoria)
  );

  const alAgregar = (p) => {
    agregar(p, 1);
    setAviso(`"${p.nombre}" se añadió al carrito`);
  };

  return (
    <div>
      <h2 className="mb-3">Productos</h2>
      <div className="row g-2 mb-4">
        <div className="col-12 col-md-8">
          <input className="form-control" placeholder="Buscar..." aria-label="Buscar productos"
            value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </div>
        <div className="col-12 col-md-4">
          <select className="form-select" aria-label="Filtrar por categoría" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="">Todas las categorías</option>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </div>
      </div>
      {aviso && <div role="status" className="alert alert-success py-2">{aviso}</div>}
      <Estado cargando={cargando} error={error} />
      {!cargando && !error && <ProductList productos={filtrados} onAdd={alAgregar} />}
    </div>
  );
}
