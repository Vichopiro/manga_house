import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CartTable from '../components/CartTable.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { BoletasApi } from '../api/services.js';
import { formatoPrecio } from '../utils/format.js';

export default function Carrito() {
  const { items, cambiar, quitar, vaciar } = useCart();
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [boleta, setBoleta] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const comprar = async () => {
    setError('');
    if (!usuario) {
      navigate('/login');
      return;
    }
    setEnviando(true);
    try {
      const resp = await BoletasApi.crear(items.map((i) => ({ productoId: i.id, cantidad: i.cantidad })));
      setBoleta(resp);
      vaciar();
    } catch (e) {
      setError(e.status === 403 ? 'Tu rol no permite realizar compras' : e.message);
    } finally {
      setEnviando(false);
    }
  };

  if (boleta) {
    return (
      <div className="alert alert-success" role="status">
        <h4>¡Compra realizada!</h4>
        <p className="mb-1">Boleta N° {boleta.id} · Total {formatoPrecio(boleta.total)}</p>
        <Link to="/productos" className="btn btn-dark mt-2">Seguir comprando</Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-3">Carrito de compras</h2>
      {error && <div role="alert" className="alert alert-danger">{error}</div>}
      {items.length === 0 ? (
        <p className="text-muted">Tu carrito está vacío. <Link to="/productos">Ver productos</Link></p>
      ) : (
        <>
          <CartTable items={items} onCambiar={cambiar} onQuitar={quitar} />
          <div className="text-end">
            <button className="btn btn-outline-secondary me-2" onClick={vaciar}>Limpiar</button>
            <button className="btn btn-success" onClick={comprar} disabled={enviando}>
              {enviando ? 'Procesando...' : 'Comprar ahora'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
