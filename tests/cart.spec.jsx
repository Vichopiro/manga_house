import { agregarItem, cambiarCantidad, quitarItem, totalCarrito, cantidadCarrito } from '../src/utils/cart.js';

describe('Lógica del carrito', () => {
  const p1 = { id: 1, nombre: 'One Piece', precio: 1000, stock: 5, imagen: '/a.png' };
  const p2 = { id: 2, nombre: 'Naruto', precio: 2000, stock: 2, imagen: '/b.png' };

  it('agrega un producto nuevo con su cantidad', () => {
    const r = agregarItem([], p1, 2);
    expect(r.length).toBe(1);
    expect(r[0].cantidad).toBe(2);
  });

  it('suma la cantidad si el producto ya estaba y respeta el stock', () => {
    let r = agregarItem([], p1, 3);
    r = agregarItem(r, p1, 3);
    expect(r[0].cantidad).toBe(5);
  });

  it('no deja agregar más que el stock en un producto nuevo', () => {
    expect(agregarItem([], p2, 10)[0].cantidad).toBe(2);
  });

  it('cambia la cantidad, y si es 0 elimina el item', () => {
    const base = agregarItem(agregarItem([], p1, 1), p2, 1);
    expect(cambiarCantidad(base, 1, 4).find((i) => i.id === 1).cantidad).toBe(4);
    expect(cambiarCantidad(base, 1, 99).find((i) => i.id === 1).cantidad).toBe(5);
    expect(cambiarCantidad(base, 1, 0).length).toBe(1);
  });

  it('quita items y calcula totales', () => {
    const base = agregarItem(agregarItem([], p1, 2), p2, 1);
    expect(totalCarrito(base)).toBe(4000);
    expect(cantidadCarrito(base)).toBe(3);
    expect(quitarItem(base, 1).length).toBe(1);
    expect(totalCarrito([])).toBe(0);
  });
});
