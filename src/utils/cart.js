export function agregarItem(items, producto, cantidad = 1) {
  const existente = items.find((i) => i.id === producto.id);
  const maximo = producto.stock ?? Infinity;
  if (existente) {
    return items.map((i) =>
      i.id === producto.id ? { ...i, cantidad: Math.min(i.cantidad + cantidad, maximo) } : i
    );
  }
  return [
    ...items,
    {
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      imagen: producto.imagen,
      stock: producto.stock,
      cantidad: Math.min(cantidad, maximo),
    },
  ];
}

export function cambiarCantidad(items, id, cantidad) {
  if (cantidad <= 0) return items.filter((i) => i.id !== id);
  return items.map((i) => (i.id === id ? { ...i, cantidad: Math.min(cantidad, i.stock ?? Infinity) } : i));
}

export function quitarItem(items, id) {
  return items.filter((i) => i.id !== id);
}

export function totalCarrito(items) {
  return items.reduce((acc, i) => acc + i.precio * i.cantidad, 0);
}

export function cantidadCarrito(items) {
  return items.reduce((acc, i) => acc + i.cantidad, 0);
}
