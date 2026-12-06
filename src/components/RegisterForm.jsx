import { useState } from 'react';
import Campo, { claseInput } from './Campo.jsx';
import { regiones } from '../data/zonas.js';
import {
  validarNombre,
  validarEmail,
  validarPassword,
  validarConfirmacion,
  validarTelefono,
  validarSeleccion,
} from '../utils/validators.js';

const vacio = { nombre: '', email: '', password: '', confirmacion: '', telefono: '', region: '', comuna: '' };

function validarTodo(d) {
  const res = {};
  const mapa = {
    nombre: validarNombre(d.nombre),
    email: validarEmail(d.email),
    password: validarPassword(d.password),
    confirmacion: validarConfirmacion(d.password, d.confirmacion),
    telefono: validarTelefono(d.telefono),
    region: validarSeleccion(d.region, 'una región'),
    comuna: validarSeleccion(d.comuna, 'una comuna'),
  };
  Object.keys(mapa).forEach((k) => {
    if (mapa[k]) res[k] = mapa[k];
  });
  return res;
}

export default function RegisterForm({ onRegister, errorServidor = '', enviando = false }) {
  const [datos, setDatos] = useState(vacio);
  const [tocados, setTocados] = useState({});
  const errores = validarTodo(datos);

  const cambiar = (campo, valor) => {
    setDatos((d) => (campo === 'region' ? { ...d, region: valor, comuna: '' } : { ...d, [campo]: valor }));
  };
  const tocar = (campo) => setTocados((t) => ({ ...t, [campo]: true }));
  const err = (campo) => (tocados[campo] ? errores[campo] : '');
  const clase = (campo) => claseInput(err(campo), tocados[campo]);

  const comunas = regiones.find((r) => r.nombre === datos.region)?.comunas || [];

  const handleSubmit = (ev) => {
    ev.preventDefault();
    setTocados({ nombre: true, email: true, password: true, confirmacion: true, telefono: true, region: true, comuna: true });
    if (Object.keys(errores).length > 0) return;
    onRegister(datos);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="card card-body shadow-sm">
      <h4 className="mb-3">Registro de usuario</h4>
      {errorServidor && <div role="alert" className="alert alert-danger">{errorServidor}</div>}

      <Campo id="nombre" etiqueta="Nombre completo" error={err('nombre')}>
        <input id="nombre" type="text" autoComplete="name" className={clase('nombre')}
          value={datos.nombre} onChange={(e) => cambiar('nombre', e.target.value)} onBlur={() => tocar('nombre')} />
      </Campo>

      <Campo id="email" etiqueta="Correo" error={err('email')}>
        <input id="email" type="email" autoComplete="email" list="dominios" className={clase('email')}
          placeholder="nombre@correo.cl"
          value={datos.email} onChange={(e) => cambiar('email', e.target.value)} onBlur={() => tocar('email')} />
        <datalist id="dominios">
          <option value={datos.email.split('@')[0] + '@gmail.com'} />
          <option value={datos.email.split('@')[0] + '@duocuc.cl'} />
          <option value={datos.email.split('@')[0] + '@hotmail.com'} />
        </datalist>
      </Campo>

      <Campo id="password" etiqueta="Contraseña" error={err('password')} ayuda="Mínimo 6 caracteres, con letras y números">
        <input id="password" type="password" autoComplete="new-password" className={clase('password')}
          value={datos.password} onChange={(e) => cambiar('password', e.target.value)} onBlur={() => tocar('password')} />
      </Campo>

      <Campo id="confirmacion" etiqueta="Confirmar contraseña" error={err('confirmacion')}>
        <input id="confirmacion" type="password" autoComplete="new-password" className={clase('confirmacion')}
          value={datos.confirmacion} onChange={(e) => cambiar('confirmacion', e.target.value)} onBlur={() => tocar('confirmacion')} />
      </Campo>

      <Campo id="telefono" etiqueta="Teléfono (opcional)" error={err('telefono')}>
        <input id="telefono" type="tel" autoComplete="tel" className={clase('telefono')} placeholder="9 1234 5678"
          value={datos.telefono} onChange={(e) => cambiar('telefono', e.target.value)} onBlur={() => tocar('telefono')} />
      </Campo>

      <div className="row">
        <div className="col-12 col-md-6">
          <Campo id="region" etiqueta="Región" error={err('region')}>
            <select id="region" className={clase('region').replace('form-control', 'form-select')}
              value={datos.region} onChange={(e) => cambiar('region', e.target.value)} onBlur={() => tocar('region')}>
              <option value="">-- Seleccione la región --</option>
              {regiones.map((r) => <option key={r.nombre} value={r.nombre}>{r.nombre}</option>)}
            </select>
          </Campo>
        </div>
        <div className="col-12 col-md-6">
          <Campo id="comuna" etiqueta="Comuna" error={err('comuna')}>
            <select id="comuna" className={clase('comuna').replace('form-control', 'form-select')}
              value={datos.comuna} onChange={(e) => cambiar('comuna', e.target.value)} onBlur={() => tocar('comuna')}
              disabled={!datos.region}>
              <option value="">-- Seleccione la comuna --</option>
              {comunas.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Campo>
        </div>
      </div>

      <button type="submit" className="btn btn-dark" disabled={enviando}>
        {enviando ? 'Registrando...' : 'Registrar'}
      </button>
    </form>
  );
}
