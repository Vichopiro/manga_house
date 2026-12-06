import { useState } from 'react';
import Campo, { claseInput } from './Campo.jsx';
import { validarNombre, validarEmail, validarMensaje } from '../utils/validators.js';

export default function ContactForm({ onEnviar }) {
  const [datos, setDatos] = useState({ nombre: '', email: '', mensaje: '' });
  const [tocados, setTocados] = useState({});
  const [enviado, setEnviado] = useState(false);

  const errores = {
    nombre: validarNombre(datos.nombre),
    email: validarEmail(datos.email),
    mensaje: validarMensaje(datos.mensaje),
  };
  const err = (c) => (tocados[c] ? errores[c] : '');

  const cambiar = (c, v) => {
    setEnviado(false);
    setDatos((d) => ({ ...d, [c]: v }));
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    setTocados({ nombre: true, email: true, mensaje: true });
    if (errores.nombre || errores.email || errores.mensaje) return;
    onEnviar(datos);
    setDatos({ nombre: '', email: '', mensaje: '' });
    setTocados({});
    setEnviado(true);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="card card-body shadow-sm">
      <h4 className="mb-3">Formulario de contacto</h4>
      {enviado && <div role="status" className="alert alert-success">Mensaje enviado correctamente. ¡Gracias por escribirnos!</div>}
      <Campo id="nombre" etiqueta="Nombre completo" error={err('nombre')}>
        <input id="nombre" type="text" autoComplete="name" className={claseInput(err('nombre'), tocados.nombre)}
          value={datos.nombre} onChange={(e) => cambiar('nombre', e.target.value)} onBlur={() => setTocados((t) => ({ ...t, nombre: true }))} />
      </Campo>
      <Campo id="email" etiqueta="Correo" error={err('email')}>
        <input id="email" type="email" autoComplete="email" className={claseInput(err('email'), tocados.email)}
          value={datos.email} onChange={(e) => cambiar('email', e.target.value)} onBlur={() => setTocados((t) => ({ ...t, email: true }))} />
      </Campo>
      <Campo id="mensaje" etiqueta="Mensaje" error={err('mensaje')} ayuda={`${datos.mensaje.length}/500 caracteres`}>
        <textarea id="mensaje" rows="4" className={claseInput(err('mensaje'), tocados.mensaje)}
          value={datos.mensaje} onChange={(e) => cambiar('mensaje', e.target.value)} onBlur={() => setTocados((t) => ({ ...t, mensaje: true }))} />
      </Campo>
      <button type="submit" className="btn btn-dark">Enviar mensaje</button>
    </form>
  );
}
