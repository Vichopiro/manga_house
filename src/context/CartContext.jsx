import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { agregarItem, cambiarCantidad, quitarItem, totalCarrito, cantidadCarrito } from '../utils/cart.js';

const CLAVE = 'mangahouse.carrito';
const CartContext = createContext(null);

function leer() {
  try {
    const crudo = localStorage.getItem(CLAVE);
    return crudo ? JSON.parse(crudo) : [];
  } catch (e) {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(leer);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(items));
    } catch (e) {
      /* sin almacenamiento disponible */
    }
  }, [items]);

  const agregar = useCallback((producto, cantidad = 1) => setItems((a) => agregarItem(a, producto, cantidad)), []);
  const cambiar = useCallback((id, cantidad) => setItems((a) => cambiarCantidad(a, id, cantidad)), []);
  const quitar = useCallback((id) => setItems((a) => quitarItem(a, id)), []);
  const vaciar = useCallback(() => setItems([]), []);

  const valor = useMemo(
    () => ({ items, agregar, cambiar, quitar, vaciar, total: totalCarrito(items), cantidad: cantidadCarrito(items) }),
    [items, agregar, cambiar, quitar, vaciar]
  );

  return <CartContext.Provider value={valor}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider');
  return ctx;
}
