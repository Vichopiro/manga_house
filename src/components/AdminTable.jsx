import { formatoPrecio } from '../utils/format.js';

export default function AdminTable({ productos, onEditar, onEliminar }) {
  return (
    <div className="table-responsive">
      <table className="table table-striped align-middle">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Categoría</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {productos.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.nombre}</td>
              <td>{p.categoria}</td>
              <td>{formatoPrecio(p.precio)}</td>
              <td>{p.stock}</td>
              <td>
                <button className="btn btn-sm btn-warning me-2" onClick={() => onEditar(p)}>Editar</button>
                <button className="btn btn-sm btn-danger" onClick={() => onEliminar(p)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
