import { useState } from 'react';
import Campo, { claseInput } from './Campo.jsx';
import { validarEmail } from '../utils/validators.js';

export default function LoginForm({ onLogin, errorServidor = '', enviando = false }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errores, setErrores] = useState({});
  const [tocados, setTocados] = useState({});

  const validar = (e, p) => {
    const res = {};
    const ee = validarEmail(e);
    if (ee) res.email = ee;
    if (!p) res.password = 'La contraseña es obligatoria';
    return res;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    const res = validar(email, password);
    setErrores(res);
    setTocados({ email: true, password: true });
    if (Object.keys(res).length > 0) return;
    onLogin({ email, password });
  };

  const alBlur = (campo) => {
    setTocados((t) => ({ ...t, [campo]: true }));
    setErrores(validar(email, password));
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="card card-body shadow-sm">
      <h4 className="mb-3">Iniciar sesión</h4>
      {errorServidor && (
        <div role="alert" className="alert alert-danger">{errorServidor}</div>
      )}
      <Campo id="email" etiqueta="Correo" error={tocados.email ? errores.email : ''}>
        <input
          id="email"
          type="email"
          autoComplete="username"
          list="sugerencias-correo"
          placeholder="nombre@correo.cl"
          className={claseInput(tocados.email && errores.email, tocados.email)}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => alBlur('email')}
          aria-invalid={!!(tocados.email && errores.email)}
        />
        <datalist id="sugerencias-correo">
          <option value="admin@mangahouse.cl" />
          <option value="vendedor@mangahouse.cl" />
          <option value="cliente@mangahouse.cl" />
        </datalist>
      </Campo>
      <Campo id="password" etiqueta="Contraseña" error={tocados.password ? errores.password : ''}>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          className={claseInput(tocados.password && errores.password, tocados.password)}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onBlur={() => alBlur('password')}
          aria-invalid={!!(tocados.password && errores.password)}
        />
      </Campo>
      <button type="submit" className="btn btn-dark" disabled={enviando}>
        {enviando ? 'Ingresando...' : 'Iniciar sesión'}
      </button>
    </form>
  );
}
