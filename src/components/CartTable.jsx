import { formatoPrecio } from '../utils/format.js';

export default function CartTable({ items, onCambiar, onQuitar }) {
  const total = items.reduce((acc, i) => acc + i.precio * i.cantidad, 0);
  return (
    <div className="table-responsive">
      <table className="table align-middle">
        <thead>
          <tr>
            <th>Producto</th>
            <th>Precio</th>
            <th>Cantidad</th>
            <th>Subtotal</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.id}>
              <td>{i.nombre}</td>
              <td>{formatoPrecio(i.precio)}</td>
              <td style={{ maxWidth: 110 }}>
                <input
                  type="number"
                  min="1"
                  max={i.stock}
                  className="form-control form-control-sm"
                  aria-label={`Cantidad de ${i.nombre}`}
                  value={i.cantidad}
                  onChange={(e) => onCambiar(i.id, Number(e.target.value))}
                />
              </td>
              <td>{formatoPrecio(i.precio * i.cantidad)}</td>
              <td><button className="btn btn-sm btn-danger" onClick={() => onQuitar(i.id)}>Eliminar</button></td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th colSpan="3" className="text-end">Total</th>
            <th>{formatoPrecio(total)}</th>
            <th></th>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
