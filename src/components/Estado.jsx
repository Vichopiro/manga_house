export default function Estado({ cargando, error }) {
  if (cargando) return <p className="text-center text-muted">Cargando...</p>;
  if (error) return <div role="alert" className="alert alert-danger">{error}</div>;
  return null;
}
