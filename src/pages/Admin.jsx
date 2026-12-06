import { useCallback, useEffect, useState } from 'react';
import AdminTable from '../components/AdminTable.jsx';
import ProductForm from '../components/ProductForm.jsx';
import UsuarioForm from '../components/UsuarioForm.jsx';
import Estado from '../components/Estado.jsx';
import { ProductosApi, CategoriasApi, UsuariosApi, BoletasApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatoPrecio, formatoFecha } from '../utils/format.js';

function mensajeError(e) {
  return e.errores && e.errores.length ? `${e.message}: ${e.errores.join(', ')}` : e.message;
}

function PanelProductos() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [editando, setEditando] = useState(null);
  const [error, setError] = useState('');
  const [errorForm, setErrorForm] = useState('');
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(() => {
    setCargando(true);
    Promise.all([ProductosApi.listar(), CategoriasApi.listar()])
      .then(([p, c]) => { setProductos(p); setCategorias(c); setError(''); })
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  useEffect(cargar, [cargar]);

  const guardar = async (datos) => {
    setErrorForm('');
    try {
      if (editando.id) await ProductosApi.actualizar(editando.id, datos);
      else await ProductosApi.crear(datos);
      setEditando(null);
      cargar();
    } catch (e) {
      setErrorForm(mensajeError(e));
    }
  };

  const eliminar = async (p) => {
    if (!window.confirm(`¿Eliminar "${p.nombre}"?`)) return;
    try {
      await ProductosApi.eliminar(p.id);
      cargar();
    } catch (e) {
      setError(mensajeError(e));
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="mb-0">Productos</h4>
        <button className="btn btn-primary" onClick={() => { setErrorForm(''); setEditando({}); }}>Nuevo producto</button>
      </div>
      {editando && (
        <ProductForm key={editando.id || 'nuevo'} inicial={editando.id ? editando : null} categorias={categorias}
          onGuardar={guardar} onCancelar={() => setEditando(null)} errorServidor={errorForm} />
      )}
      <Estado cargando={cargando} error={error} />
      {!cargando && <AdminTable productos={productos} onEditar={(p) => { setErrorForm(''); setEditando(p); }} onEliminar={eliminar} />}
    </div>
  );
}

function PanelUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [editando, setEditando] = useState(null);
  const [error, setError] = useState('');
  const [errorForm, setErrorForm] = useState('');
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(() => {
    setCargando(true);
    UsuariosApi.listar()
      .then((u) => { setUsuarios(u); setError(''); })
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  useEffect(cargar, [cargar]);

  const guardar = async (datos) => {
    setErrorForm('');
    try {
      if (editando.id) await UsuariosApi.actualizar(editando.id, datos);
      else await UsuariosApi.crear(datos);
      setEditando(null);
      cargar();
    } catch (e) {
      setErrorForm(mensajeError(e));
    }
  };

  const eliminar = async (u) => {
    if (!window.confirm(`¿Eliminar al usuario "${u.nombre}"?`)) return;
    try {
      await UsuariosApi.eliminar(u.id);
      cargar();
    } catch (e) {
      setError(mensajeError(e));
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="mb-0">Usuarios</h4>
        <button className="btn btn-primary" onClick={() => { setErrorForm(''); setEditando({}); }}>Nuevo usuario</button>
      </div>
      {editando && (
        <UsuarioForm key={editando.id || 'nuevo'} inicial={editando.id ? editando : null}
          onGuardar={guardar} onCancelar={() => setEditando(null)} errorServidor={errorForm} />
      )}
      <Estado cargando={cargando} error={error} />
      {!cargando && (
        <div className="table-responsive">
          <table className="table table-striped align-middle">
            <thead><tr><th>ID</th><th>Nombre</th><th>Correo</th><th>Rol</th><th>Acciones</th></tr></thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td><td>{u.nombre}</td><td>{u.email}</td><td>{u.rol}</td>
                  <td>
                    <button className="btn btn-sm btn-warning me-2" onClick={() => { setErrorForm(''); setEditando(u); }}>Editar</button>
                    <button className="btn btn-sm btn-danger" onClick={() => eliminar(u)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function PanelBoletas({ puedeAnular }) {
  const [boletas, setBoletas] = useState([]);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(() => {
    setCargando(true);
    BoletasApi.listar()
      .then((b) => { setBoletas(b); setError(''); })
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  useEffect(cargar, [cargar]);

  const anular = async (b) => {
    if (!window.confirm(`¿Anular la boleta N° ${b.id}?`)) return;
    try {
      await BoletasApi.anular(b.id);
      cargar();
    } catch (e) {
      setError(mensajeError(e));
    }
  };

  return (
    <div>
      <h4 className="mb-3">Boletas</h4>
      <Estado cargando={cargando} error={error} />
      {!cargando && (
        <div className="table-responsive">
          <table className="table table-striped align-middle">
            <thead><tr><th>N°</th><th>Fecha</th><th>Cliente</th><th>Detalle</th><th>Total</th><th>Estado</th>{puedeAnular && <th></th>}</tr></thead>
            <tbody>
              {boletas.map((b) => (
                <tr key={b.id}>
                  <td>{b.id}</td>
                  <td>{formatoFecha(b.fecha)}</td>
                  <td>{b.usuarioNombre}</td>
                  <td>{b.detalles.map((d) => `${d.cantidad} x ${d.productoNombre}`).join(', ')}</td>
                  <td>{formatoPrecio(b.total)}</td>
                  <td>{b.estado}</td>
                  {puedeAnular && (
                    <td>{b.estado !== 'ANULADA' && <button className="btn btn-sm btn-danger" onClick={() => anular(b)}>Anular</button>}</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function Admin() {
  const { esAdmin } = useAuth();
  const [tab, setTab] = useState(esAdmin ? 'productos' : 'boletas');

  return (
    <div>
      <h2 className="mb-3">Panel de administración</h2>
      <ul className="nav nav-tabs mb-4">
        {esAdmin && (
          <>
            <li className="nav-item"><button className={'nav-link' + (tab === 'productos' ? ' active' : '')} onClick={() => setTab('productos')}>Productos</button></li>
            <li className="nav-item"><button className={'nav-link' + (tab === 'usuarios' ? ' active' : '')} onClick={() => setTab('usuarios')}>Usuarios</button></li>
          </>
        )}
        <li className="nav-item"><button className={'nav-link' + (tab === 'boletas' ? ' active' : '')} onClick={() => setTab('boletas')}>Boletas</button></li>
      </ul>
      {tab === 'productos' && esAdmin && <PanelProductos />}
      {tab === 'usuarios' && esAdmin && <PanelUsuarios />}
      {tab === 'boletas' && <PanelBoletas puedeAnular={esAdmin} />}
    </div>
  );
}
