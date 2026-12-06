import ProductList from '../src/components/ProductList.jsx';
import ProductCard from '../src/components/ProductCard.jsx';
import CartTable from '../src/components/CartTable.jsx';
import AdminTable from '../src/components/AdminTable.jsx';
import LoginForm from '../src/components/LoginForm.jsx';
import RegisterForm from '../src/components/RegisterForm.jsx';
import ContactForm from '../src/components/ContactForm.jsx';
import ProductForm from '../src/components/ProductForm.jsx';
import UsuarioForm from '../src/components/UsuarioForm.jsx';
import Footer from '../src/components/Footer.jsx';
import Estado from '../src/components/Estado.jsx';
import { renderizar, escribir, click, perderFoco, enviarFormulario, productosDemo, categoriasDemo } from './helpers.jsx';

describe('Componentes de presentación', () => {
  let vista;
  afterEach(() => { if (vista) vista.limpiar(); vista = null; });

  it('ProductList renderiza una tarjeta por producto', () => {
    vista = renderizar(<ProductList productos={productosDemo} onAdd={() => {}} />);
    expect(vista.contenedor.querySelectorAll('.card').length).toBe(productosDemo.length);
  });

  it('ProductList muestra un mensaje cuando no hay productos', () => {
    vista = renderizar(<ProductList productos={[]} onAdd={() => {}} />);
    expect(vista.contenedor.textContent).toContain('No hay productos');
  });

  it('ProductCard muestra sus props y llama a onAdd con el producto', () => {
    const onAdd = jasmine.createSpy('onAdd');
    vista = renderizar(<ProductCard producto={productosDemo[0]} onAdd={onAdd} />);
    expect(vista.contenedor.querySelector('.card-title').textContent).toBe('One Piece Vol. 1');
    expect(vista.contenedor.querySelector('a').getAttribute('href')).toBe('/productos/1');
    click(vista.contenedor.querySelector('button'));
    expect(onAdd).toHaveBeenCalledWith(productosDemo[0]);
  });

  it('ProductCard deshabilita el botón si no hay stock y usa placeholder sin imagen', () => {
    const sinStock = { ...productosDemo[2], imagen: '' };
    vista = renderizar(<ProductCard producto={sinStock} onAdd={() => {}} />);
    const boton = vista.contenedor.querySelector('button');
    expect(boton.disabled).toBeTrue();
    expect(boton.textContent).toBe('Sin stock');
    expect(vista.contenedor.querySelector('.placeholder-img')).not.toBeNull();
  });

  it('CartTable calcula el total y dispara los eventos de cantidad y quitar', () => {
    const items = [
      { id: 1, nombre: 'A', precio: 1000, cantidad: 2, stock: 5 },
      { id: 2, nombre: 'B', precio: 500, cantidad: 1, stock: 5 },
    ];
    const onCambiar = jasmine.createSpy('onCambiar');
    const onQuitar = jasmine.createSpy('onQuitar');
    vista = renderizar(<CartTable items={items} onCambiar={onCambiar} onQuitar={onQuitar} />);
    expect(vista.contenedor.querySelector('tfoot').textContent.replace(/\D/g, '')).toBe('2500');
    escribir(vista.contenedor.querySelector('input[type="number"]'), '3');
    expect(onCambiar).toHaveBeenCalledWith(1, 3);
    click(vista.contenedor.querySelectorAll('tbody button')[1]);
    expect(onQuitar).toHaveBeenCalledWith(2);
  });

  it('AdminTable muestra filas y llama a editar y eliminar', () => {
    const onEditar = jasmine.createSpy('onEditar');
    const onEliminar = jasmine.createSpy('onEliminar');
    vista = renderizar(<AdminTable productos={productosDemo} onEditar={onEditar} onEliminar={onEliminar} />);
    expect(vista.contenedor.querySelectorAll('tbody tr').length).toBe(3);
    click(vista.contenedor.querySelector('.btn-warning'));
    click(vista.contenedor.querySelector('.btn-danger'));
    expect(onEditar).toHaveBeenCalledWith(productosDemo[0]);
    expect(onEliminar).toHaveBeenCalledWith(productosDemo[0]);
  });

  it('Footer y Estado se renderizan según sus props', () => {
    vista = renderizar(<div><Footer /><Estado cargando={false} error="Falló" /></div>);
    expect(vista.contenedor.querySelector('footer')).not.toBeNull();
    expect(vista.contenedor.querySelector('[role="alert"]').textContent).toBe('Falló');
    vista.limpiar();
    vista = renderizar(<Estado cargando={true} error="" />);
    expect(vista.contenedor.textContent).toContain('Cargando');
    vista.limpiar();
    vista = renderizar(<Estado cargando={false} error="" />);
    expect(vista.contenedor.textContent).toBe('');
  });
});

describe('Formularios con validación', () => {
  let vista;
  afterEach(() => { if (vista) vista.limpiar(); vista = null; });

  it('LoginForm no muestra errores al inicio y los muestra al enviar vacío', () => {
    const onLogin = jasmine.createSpy('onLogin');
    vista = renderizar(<LoginForm onLogin={onLogin} />);
    expect(vista.contenedor.querySelector('.invalid-feedback')).toBeNull();
    enviarFormulario(vista.contenedor.querySelector('form'));
    expect(vista.contenedor.querySelectorAll('.invalid-feedback').length).toBe(2);
    expect(onLogin).not.toHaveBeenCalled();
  });

  it('LoginForm valida el formato del correo y llama a onLogin con datos correctos', () => {
    const onLogin = jasmine.createSpy('onLogin');
    vista = renderizar(<LoginForm onLogin={onLogin} />);
    escribir(vista.contenedor.querySelector('#email'), 'correo-malo');
    escribir(vista.contenedor.querySelector('#password'), 'Cliente123');
    enviarFormulario(vista.contenedor.querySelector('form'));
    expect(vista.contenedor.querySelector('.invalid-feedback').textContent).toContain('válido');
    escribir(vista.contenedor.querySelector('#email'), 'cliente@mangahouse.cl');
    enviarFormulario(vista.contenedor.querySelector('form'));
    expect(onLogin).toHaveBeenCalledWith({ email: 'cliente@mangahouse.cl', password: 'Cliente123' });
  });

  it('LoginForm muestra el error del servidor y usa autocompletar', () => {
    vista = renderizar(<LoginForm onLogin={() => {}} errorServidor="Correo o contraseña incorrectos" />);
    expect(vista.contenedor.querySelector('[role="alert"]').textContent).toContain('incorrectos');
    expect(vista.contenedor.querySelector('#email').getAttribute('autocomplete')).toBe('username');
    expect(vista.contenedor.querySelector('#password').getAttribute('autocomplete')).toBe('current-password');
    expect(vista.contenedor.querySelectorAll('datalist option').length).toBe(3);
  });

  it('LoginForm valida al salir del campo (blur)', () => {
    vista = renderizar(<LoginForm onLogin={() => {}} />);
    const email = vista.contenedor.querySelector('#email');
    escribir(email, 'x');
    perderFoco(email);
    expect(vista.contenedor.querySelector('.invalid-feedback')).not.toBeNull();
  });

  it('RegisterForm bloquea el envío con datos inválidos y muestra todos los errores', () => {
    const onRegister = jasmine.createSpy('onRegister');
    vista = renderizar(<RegisterForm onRegister={onRegister} />);
    enviarFormulario(vista.contenedor.querySelector('form'));
    expect(vista.contenedor.querySelectorAll('.invalid-feedback').length).toBeGreaterThanOrEqual(6);
    expect(onRegister).not.toHaveBeenCalled();
  });

  it('RegisterForm detecta contraseñas distintas', () => {
    vista = renderizar(<RegisterForm onRegister={() => {}} />);
    escribir(vista.contenedor.querySelector('#password'), 'Clave123');
    escribir(vista.contenedor.querySelector('#confirmacion'), 'Clave124');
    enviarFormulario(vista.contenedor.querySelector('form'));
    expect(vista.contenedor.textContent).toContain('no coinciden');
  });

  it('RegisterForm carga las comunas según la región y envía los datos válidos', () => {
    const onRegister = jasmine.createSpy('onRegister');
    vista = renderizar(<RegisterForm onRegister={onRegister} />);
    const c = vista.contenedor;
    expect(c.querySelector('#comuna').disabled).toBeTrue();
    escribir(c.querySelector('#nombre'), 'Vicente Vega');
    escribir(c.querySelector('#email'), 'vicente@duocuc.cl');
    escribir(c.querySelector('#password'), 'Clave123');
    escribir(c.querySelector('#confirmacion'), 'Clave123');
    escribir(c.querySelector('#telefono'), '9 1234 5678');
    escribir(c.querySelector('#region'), 'Región de Ñuble');
    expect(c.querySelector('#comuna').disabled).toBeFalse();
    expect(c.querySelectorAll('#comuna option').length).toBe(4);
    escribir(c.querySelector('#comuna'), 'Chillán');
    enviarFormulario(c.querySelector('form'));
    expect(onRegister).toHaveBeenCalledTimes(1);
    expect(onRegister.calls.mostRecent().args[0].email).toBe('vicente@duocuc.cl');
  });

  it('ContactForm valida y confirma el envío limpiando el formulario', () => {
    const onEnviar = jasmine.createSpy('onEnviar');
    vista = renderizar(<ContactForm onEnviar={onEnviar} />);
    const c = vista.contenedor;
    enviarFormulario(c.querySelector('form'));
    expect(onEnviar).not.toHaveBeenCalled();
    expect(c.querySelectorAll('.invalid-feedback').length).toBe(3);
    escribir(c.querySelector('#nombre'), 'Ana Pérez');
    escribir(c.querySelector('#email'), 'ana@correo.cl');
    escribir(c.querySelector('#mensaje'), 'Hola, quiero consultar por un pedido');
    enviarFormulario(c.querySelector('form'));
    expect(onEnviar).toHaveBeenCalledTimes(1);
    expect(c.querySelector('[role="status"]').textContent).toContain('enviado');
    expect(c.querySelector('#nombre').value).toBe('');
  });

  it('ProductForm valida y entrega el producto con números', () => {
    const onGuardar = jasmine.createSpy('onGuardar');
    vista = renderizar(<ProductForm categorias={categoriasDemo} onGuardar={onGuardar} onCancelar={() => {}} />);
    const c = vista.contenedor;
    enviarFormulario(c.querySelector('form'));
    expect(onGuardar).not.toHaveBeenCalled();
    escribir(c.querySelector('#p-nombre'), 'Manga Test');
    escribir(c.querySelector('#p-categoria'), '1');
    escribir(c.querySelector('#p-precio'), '5000');
    escribir(c.querySelector('#p-stock'), '10');
    enviarFormulario(c.querySelector('form'));
    expect(onGuardar).toHaveBeenCalledWith(jasmine.objectContaining({ nombre: 'Manga Test', precio: 5000, stock: 10, categoriaId: 1 }));
  });

  it('ProductForm en modo edición carga los datos y permite cancelar', () => {
    const onCancelar = jasmine.createSpy('onCancelar');
    vista = renderizar(<ProductForm inicial={productosDemo[0]} categorias={categoriasDemo} onGuardar={() => {}} onCancelar={onCancelar} errorServidor="Error de prueba" />);
    expect(vista.contenedor.querySelector('#p-nombre').value).toBe('One Piece Vol. 1');
    expect(vista.contenedor.textContent).toContain('Editar producto');
    expect(vista.contenedor.querySelector('[role="alert"]').textContent).toBe('Error de prueba');
    click(vista.contenedor.querySelector('.btn-outline-secondary'));
    expect(onCancelar).toHaveBeenCalled();
  });

  it('UsuarioForm exige contraseña al crear y no al editar', () => {
    const onGuardar = jasmine.createSpy('onGuardar');
    vista = renderizar(<UsuarioForm onGuardar={onGuardar} onCancelar={() => {}} />);
    let c = vista.contenedor;
    escribir(c.querySelector('#u-nombre'), 'Ana Pérez');
    escribir(c.querySelector('#u-email'), 'ana@correo.cl');
    enviarFormulario(c.querySelector('form'));
    expect(onGuardar).not.toHaveBeenCalled();
    escribir(c.querySelector('#u-password'), 'Clave123');
    escribir(c.querySelector('#u-rol'), 'VENDEDOR');
    enviarFormulario(c.querySelector('form'));
    expect(onGuardar).toHaveBeenCalledWith(jasmine.objectContaining({ rol: 'VENDEDOR', email: 'ana@correo.cl' }));
    vista.limpiar();

    const onGuardar2 = jasmine.createSpy('onGuardar2');
    vista = renderizar(<UsuarioForm inicial={{ id: 5, nombre: 'Ana Pérez', email: 'ana@correo.cl', rol: 'CLIENTE' }} onGuardar={onGuardar2} onCancelar={() => {}} />);
    enviarFormulario(vista.contenedor.querySelector('form'));
    expect(onGuardar2).toHaveBeenCalledTimes(1);
  });
});
