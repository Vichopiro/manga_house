import { useState } from 'react';
import Campo, { claseInput } from './Campo.jsx';
import { validarProducto } from '../utils/validators.js';

export default function ProductForm({ inicial, categorias, onGuardar, onCancelar, errorServidor }) {
  const [datos, setDatos] = useState({
    nombre: inicial?.nombre || '',
    descripcion: inicial?.descripcion || '',
    precio: inicial?.precio ?? '',
    stock: inicial?.stock ?? '',
    imagen: inicial?.imagen || '',
    categoriaId: inicial?.categoriaId || '',
  });
  const [tocados, setTocados] = useState({});
  const errores = validarProducto(datos);
  const err = (c) => (tocados[c] ? errores[c] : '');
  const cambiar = (c, v) => setDatos((d) => ({ ...d, [c]: v }));
  const tocar = (c) => setTocados((t) => ({ ...t, [c]: true }));

  const handleSubmit = (ev) => {
    ev.preventDefault();
    setTocados({ nombre: true, precio: true, stock: true, categoriaId: true });
    if (Object.keys(errores).length > 0) return;
    onGuardar({
      nombre: datos.nombre.trim(),
      descripcion: datos.descripcion.trim(),
      precio: Number(datos.precio),
      stock: Number(datos.stock),
      imagen: datos.imagen.trim(),
      categoriaId: Number(datos.categoriaId),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="card card-body shadow-sm mb-4">
      <h5 className="mb-3">{inicial ? 'Editar producto' : 'Nuevo producto'}</h5>
      {errorServidor && <div role="alert" className="alert alert-danger">{errorServidor}</div>}
      <div className="row">
        <div className="col-12 col-md-6">
          <Campo id="p-nombre" etiqueta="Nombre" error={err('nombre')}>
            <input id="p-nombre" className={claseInput(err('nombre'), tocados.nombre)} value={datos.nombre}
              onChange={(e) => cambiar('nombre', e.target.value)} onBlur={() => tocar('nombre')} />
          </Campo>
        </div>
        <div className="col-12 col-md-6">
          <Campo id="p-categoria" etiqueta="Categoría" error={err('categoriaId')}>
            <select id="p-categoria" className={claseInput(err('categoriaId'), tocados.categoriaId).replace('form-control', 'form-select')}
              value={datos.categoriaId} onChange={(e) => cambiar('categoriaId', e.target.value)} onBlur={() => tocar('categoriaId')}>
              <option value="">-- Seleccione --</option>
              {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </Campo>
        </div>
        <div className="col-6">
          <Campo id="p-precio" etiqueta="Precio (CLP)" error={err('precio')}>
            <input id="p-precio" type="number" className={claseInput(err('precio'), tocados.precio)} value={datos.precio}
              onChange={(e) => cambiar('precio', e.target.value)} onBlur={() => tocar('precio')} />
          </Campo>
        </div>
        <div className="col-6">
          <Campo id="p-stock" etiqueta="Stock" error={err('stock')}>
            <input id="p-stock" type="number" className={claseInput(err('stock'), tocados.stock)} value={datos.stock}
              onChange={(e) => cambiar('stock', e.target.value)} onBlur={() => tocar('stock')} />
          </Campo>
        </div>
        <div className="col-12">
          <Campo id="p-imagen" etiqueta="Imagen (ruta)" ayuda="Ejemplo: /img/naruto.jpg">
            <input id="p-imagen" className="form-control" value={datos.imagen} onChange={(e) => cambiar('imagen', e.target.value)} />
          </Campo>
        </div>
        <div className="col-12">
          <Campo id="p-descripcion" etiqueta="Descripción">
            <textarea id="p-descripcion" rows="2" className="form-control" value={datos.descripcion}
              onChange={(e) => cambiar('descripcion', e.target.value)} />
          </Campo>
        </div>
      </div>
      <div>
        <button type="submit" className="btn btn-primary me-2">Guardar</button>
        <button type="button" className="btn btn-outline-secondary" onClick={onCancelar}>Cancelar</button>
      </div>
    </form>
  );
}
