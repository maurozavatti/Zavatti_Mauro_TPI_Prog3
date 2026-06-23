# Food Store — Backend JPA / Consola
## Trabajo Práctico Integrador — Programación III — UTN

Sistema de gestión de pedidos de comida implementado con Java, JPA, Hibernate y H2.

---

## Descripción

Food Store es una aplicación de consola que permite gestionar categorías, productos, usuarios y pedidos mediante un menú interactivo. Implementa operaciones CRUD completas, consultas JPQL personalizadas y baja lógica (soft delete) sobre todas las entidades.

En esta iteración la interacción se realiza completamente por consola. En una iteración posterior se expondrá una API REST para que el frontend (Parte 1) consuma los datos en lugar de los archivos `.json` locales.

---

## Tecnologías

- Java 21
- JPA / Hibernate 6.4.4
- H2 Database (modo archivo)
- Gradle (Kotlin DSL)
- Lombok

---

## Instalación y ejecución

1. Clonar o descomprimir el proyecto
2. Abrir la carpeta en IntelliJ IDEA
3. IntelliJ detecta Gradle automáticamente → click en **Load Gradle Project**
4. Esperar que descargue las dependencias
5. Abrir `src/main/java/com/utn/Main.java`
6. Click en el botón ▶️ al lado de `public static void main`

La base de datos H2 se crea automáticamente en la carpeta `data/jpa_db` al iniciar la aplicación.

---

## Credenciales de base de datos

| Campo | Valor |
|-------|-------|
| URL | `jdbc:h2:file:./data/jpa_db` |
| Usuario | `sa` |
| Contraseña | *(vacía)* |

Para ver las tablas desde IntelliJ: panel **Database** → desconectar antes de correr la app (H2 no permite dos conexiones simultáneas en modo archivo).

---

## Estructura del proyecto

src/main/java/com/utn/
├── model/
│   ├── Base.java
│   ├── Categoria.java
│   ├── Producto.java
│   ├── Usuario.java
│   ├── Pedido.java
│   ├── DetallePedido.java
│   ├── enums/
│   │   ├── Rol.java
│   │   ├── Estado.java
│   │   └── FormaPago.java
│   └── interfaces/
│       └── Calculable.java
├── repository/
│   ├── BaseRepository.java
│   ├── CategoriaRepository.java
│   ├── ProductoRepository.java
│   ├── UsuarioRepository.java
│   └── PedidoRepository.java
├── util/
│   └── JPAUtil.java
└── Main.java
src/main/resources/
└── META-INF/
    └── persistence.xml


---

## Funcionalidades

### Categorías
- Alta con validación de nombre obligatorio
- Modificación (campo vacío conserva valor anterior)
- Baja lógica (eliminado = true)
- Listado de activas

### Productos
- Alta asociada a una categoría activa
- Validación de precio (> 0) y stock (>= 0)
- Modificación y baja lógica
- Listado con categoría asignada

### Usuarios
- Alta con validación de mail único
- Modificación con validación de mail al cambiar
- Baja lógica (los pedidos permanecen)
- Búsqueda por mail con JPQL

### Pedidos
- Alta con selección de usuario, forma de pago y productos
- Validación de stock y disponibilidad por producto
- Cálculo automático de subtotales y total
- Reducción de stock al confirmar
- Toda la operación en una única transacción atómica con rollback ante error
- Cambio de estado (PENDIENTE → CONFIRMADO → TERMINADO / CANCELADO)
- Baja lógica sin restaurar stock

### Reportes
- Productos por categoría (JPQL)
- Pedidos por usuario (JPQL)
- Pedidos por estado (JPQL)
- Total facturado (pedidos TERMINADO, formateado a 2 decimales)

---

## Notas técnicas

- Las bajas son siempre lógicas: `eliminado = true`. El registro permanece en la BD y no aparece en listados activos.
- Dejar un campo vacío durante una modificación conserva el valor anterior.
- El alta de pedido usa un único `EntityManager` y una única transacción. Si falla cualquier validación se hace rollback completo.
- `JPAUtil` mantiene una única instancia de `EntityManagerFactory` para toda la aplicación.
- Cada método de repositorio abre y cierra su propio `EntityManager` en un bloque `finally`.

---

## Video Demostración

[![Food Store - TPI Programación III UTN](https://img.youtube.com/vi/2LSrVgvfqls/0.jpg)](https://youtu.be/2LSrVgvfqls)

🎥 [Ver video en YouTube](https://youtu.be/2LSrVgvfqls)

## Autor

Zavatti Mauro — Tecnicatura Universitaria en Programación — UTN