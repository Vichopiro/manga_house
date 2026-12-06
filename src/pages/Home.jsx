import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductList from '../components/ProductList.jsx';
import Estado from '../components/Estado.jsx';
import { ProductosApi } from '../api/services.js';
import { useCart } from '../context/CartContext.jsx';

export default function Home() {
  const { agregar } = useCart();
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    ProductosApi.listar()
      .then((lista) => setProductos(lista.slice(0, 4)))
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  return (
    <div>
      <section className="row align-items-center bg-light rounded p-4 mb-5">
        <div className="col-12 col-md-6">
          <h1 className="display-5">Manga House</h1>
          <p className="lead">Mangas, figuras y accesorios para coleccionistas.</p>
          <Link to="/productos" className="btn btn-dark btn-lg">Ver productos</Link>
        </div>
        <div className="col-12 col-md-6 text-center mt-3 mt-md-0">
          <img src="/img/luffy-gear5.webp" alt="Luffy Gear 5" className="img-fluid rounded hero-img" />
        </div>
      </section>
      <h2 className="mb-3">Destacados</h2>
      <Estado cargando={cargando} error={error} />
      {!cargando && !error && <ProductList productos={productos} onAdd={(p) => agregar(p, 1)} />}
    </div>
  );
}
