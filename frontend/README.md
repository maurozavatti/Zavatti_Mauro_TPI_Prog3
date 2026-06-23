# Food Store — Frontend Web
## Trabajo Práctico Integrador — Programación III — UTN

Sistema de gestión de pedidos de comida implementado con TypeScript y Vite.

---

## Descripción

Food Store es una aplicación web que permite a los clientes navegar un catálogo de productos, agregar items al carrito y realizar pedidos. Los administradores cuentan con un panel para gestionar categorías, productos y pedidos.

En esta iteración el frontend consume datos desde archivos `.json` locales mediante `fetch()`. En una iteración posterior los `fetch` se reemplazarán por llamadas a la API REST del backend Java (Parte 2).

---

## Tecnologías

- TypeScript
- Vite
- HTML5
- CSS3

---

## Instalación y ejecución

1. Clonar o descomprimir el proyecto
2. Instalar dependencias:

```bash
npm install
```

3. Iniciar el servidor de desarrollo:

```bash
npm run dev
```

4. Abrir el navegador en `http://localhost:5173`

---

## Credenciales de prueba

| Rol | Email | Contraseña |
|-----|-------|------------|
| Administrador | admin@foodstore.com | admin123 |
| Cliente | cliente@food.com | cliente123 |

---

## Estructura del proyecto

```
├── public/
│   └── data/
│       ├── categorias.json
│       ├── productos.json
│       ├── usuarios.json
│       └── pedidos.json
├── src/
│   ├── css/
│   │   ├── style.css
│   │   └── login.css
│   ├── types/
│   ├── utils/
│   └── pages/
│       ├── auth/
│       ├── store/
│       ├── client/
│       └── admin/
├── index.html
└── package.json
```

---

## Funcionalidades

### Cliente
- Login y registro con validaciones
- Catálogo con filtro por categoría, búsqueda y ordenamiento
- Detalle de producto con selector de cantidad y validación de stock
- Carrito persistente en localStorage
- Checkout con teléfono y forma de pago (Tarjeta / Transferencia / Efectivo)
- Historial de pedidos con detalle y filtro por estado

### Administrador
- Dashboard con estadísticas generales
- CRUD de categorías (alta, modificación, baja lógica)
- CRUD de productos con selección de categoría
- Gestión de pedidos con cambio de estado

---

## Notas técnicas

- Las operaciones de escritura (crear, editar, eliminar) se aplican únicamente en memoria. Al recargar la página se pierde el estado modificado. Esto es intencional para esta iteración.
- El costo de envío es una constante fija de **$500** definida en `src/pages/store/cart/cart.ts`.
- Las contraseñas se comparan en texto plano contra el JSON (solo fines educativos).
- La validación de rol es solo frontend.

---

## Video Demostración

[![Food Store - TPI Programación III UTN](https://img.youtube.com/vi/2LSrVgvfqls/0.jpg)](https://youtu.be/2LSrVgvfqls)

🎥 [Ver video en YouTube](https://youtu.be/2LSrVgvfqls)

---

## Autor

Zavatti Mauro — Tecnicatura Universitaria en Programación — UTN