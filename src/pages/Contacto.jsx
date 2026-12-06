import ContactForm from '../components/ContactForm.jsx';

const CLAVE = 'mangahouse.mensajes';

function guardarMensaje(m) {
  try {
    const lista = JSON.parse(localStorage.getItem(CLAVE) || '[]');
    lista.push({ ...m, fecha: new Date().toISOString() });
    localStorage.setItem(CLAVE, JSON.stringify(lista));
  } catch (e) {
    /* sin almacenamiento disponible */
  }
}

export default function Contacto() {
  return (
    <div className="row justify-content-center">
      <div className="col-12 col-md-8 col-lg-6">
        <ContactForm onEnviar={guardarMensaje} />
      </div>
    </div>
  );
}
