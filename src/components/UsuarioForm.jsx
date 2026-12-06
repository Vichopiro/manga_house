import { useState } from 'react';
import Campo, { claseInput } from './Campo.jsx';
import { validarUsuario } from '../utils/validators.js';

export default function UsuarioForm({ inicial, onGuardar, onCancelar, errorServidor }) {
  const [datos, setDatos] = useState({
    nombre: inicial?.nombre || '',
    email: inicial?.email || '',
    password: '',
    rol: inicial?.rol || 'CLIENTE',
  });
  const [tocados, setTocados] = useState({});
  const errores = validarUsuario(datos, !inicial);
  const err = (c) => (tocados[c] ? errores[c] : '');
  const cambiar = (c, v) => setDatos((d) => ({ ...d, [c]: v }));
  const tocar = (c) => setTocados((t) => ({ ...t, [c]: true }));

  const handleSubmit = (ev) => {
    ev.preventDefault();
    setTocados({ nombre: true, email: true, password: true, rol: true });
    if (Object.keys(errores).length > 0) return;
    onGuardar({ ...datos, nombre: datos.nombre.trim(), email: datos.email.trim().toLowerCase() });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="card card-body shadow-sm mb-4">
      <h5 className="mb-3">{inicial ? 'Editar usuario' : 'Nuevo usuario'}</h5>
      {errorServidor && <div role="alert" className="alert alert-danger">{errorServidor}</div>}
      <div className="row">
        <div className="col-12 col-md-6">
          <Campo id="u-nombre" etiqueta="Nombre" error={err('nombre')}>
            <input id="u-nombre" className={claseInput(err('nombre'), tocados.nombre)} value={datos.nombre}
              onChange={(e) => cambiar('nombre', e.target.value)} onBlur={() => tocar('nombre')} />
          </Campo>
        </div>
        <div className="col-12 col-md-6">
          <Campo id="u-email" etiqueta="Correo" error={err('email')}>
            <input id="u-email" type="email" className={claseInput(err('email'), tocados.email)} value={datos.email}
              onChange={(e) => cambiar('email', e.target.value)} onBlur={() => tocar('email')} />
          </Campo>
        </div>
        <div className="col-12 col-md-6">
          <Campo id="u-password" etiqueta="Contraseña" error={err('password')} ayuda={inicial ? 'Déjala vacía para no cambiarla' : ''}>
            <input id="u-password" type="password" autoComplete="new-password" className={claseInput(err('password'), tocados.password)}
              value={datos.password} onChange={(e) => cambiar('password', e.target.value)} onBlur={() => tocar('password')} />
          </Campo>
        </div>
        <div className="col-12 col-md-6">
          <Campo id="u-rol" etiqueta="Rol" error={err('rol')}>
            <select id="u-rol" className="form-select" value={datos.rol} onChange={(e) => cambiar('rol', e.target.value)}>
              <option value="CLIENTE">CLIENTE</option>
              <option value="VENDEDOR">VENDEDOR</option>
              <option value="ADMIN">ADMIN</option>
            </select>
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
