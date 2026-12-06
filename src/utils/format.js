export function formatoPrecio(valor) {
  return '$' + Number(valor || 0).toLocaleString('es-CL');
}

export function formatoFecha(valor) {
  if (!valor) return '';
  const f = new Date(valor);
  if (Number.isNaN(f.getTime())) return '';
  return f.toLocaleDateString('es-CL') + ' ' + f.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
}
