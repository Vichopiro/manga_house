# Manga House - Frontend

Tienda online de mangas, figuras y accesorios hecha con React + Vite + Bootstrap. Se conecta por REST al backend Spring Boot (repositorio manga-house-backend).

## Requisitos
- Node 18 o superior
- Google Chrome (para las pruebas con Karma)
- Backend corriendo en http://localhost:8080

## Instalación y ejecución
```
npm install
npm run dev
```
La app abre en http://localhost:5173. Si el backend está en otra URL, copiar `.env.example` a `.env` y cambiar `VITE_API_URL`.

## Pruebas unitarias (Jasmine + Karma)
```
npm test
```
El reporte de cobertura queda en la carpeta `coverage/`.

## Usuarios de prueba (los crea el backend)
| Rol | Correo | Contraseña |
|---|---|---|
| ADMIN | admin@mangahouse.cl | Admin123 |
| VENDEDOR | vendedor@mangahouse.cl | Vendedor123 |
| CLIENTE | cliente@mangahouse.cl | Cliente123 |

## Estructura
- `src/api`: cliente HTTP (JWT, refresh automático) y servicios REST
- `src/context`: sesión (AuthContext) y carrito (CartContext)
- `src/components`: componentes reutilizables y formularios con validación
- `src/pages`: vistas de la tienda y el panel administrador
- `src/utils`: validaciones, formato y lógica del carrito
- `tests`: pruebas unitarias
