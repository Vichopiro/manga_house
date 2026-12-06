export default function Campo({ id, etiqueta, error, children, ayuda }) {
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">{etiqueta}</label>
      {children}
      {ayuda && !error && <div className="form-text">{ayuda}</div>}
      {error && <div id={`${id}-error`} className="invalid-feedback d-block">{error}</div>}
    </div>
  );
}

export function claseInput(error, tocado) {
  if (error) return 'form-control is-invalid';
  return tocado ? 'form-control is-valid' : 'form-control';
}
