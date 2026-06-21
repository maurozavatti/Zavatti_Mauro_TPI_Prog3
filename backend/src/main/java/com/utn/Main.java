package com.utn;

import com.utn.model.Categoria;
import com.utn.model.DetallePedido;
import com.utn.model.Pedido;
import com.utn.model.Producto;
import com.utn.model.Usuario;
import com.utn.model.enums.Estado;
import com.utn.model.enums.FormaPago;
import com.utn.model.enums.Rol;
import com.utn.repository.CategoriaRepository;
import com.utn.repository.PedidoRepository;
import com.utn.repository.ProductoRepository;
import com.utn.repository.UsuarioRepository;
import com.utn.util.JPAUtil;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Scanner;

public class Main {

    static CategoriaRepository categoriaRepo = new CategoriaRepository();
    static ProductoRepository productoRepo   = new ProductoRepository();
    static UsuarioRepository usuarioRepo     = new UsuarioRepository();
    static PedidoRepository pedidoRepo       = new PedidoRepository();
    static Scanner scanner = new Scanner(System.in);

    public static void main(String[] args) {

        boolean salir = false;
        while (!salir) {
            System.out.println("\n╔══════════════════════════════╗");
            System.out.println("║      FOOD STORE - MENU       ║");
            System.out.println("╠══════════════════════════════╣");
            System.out.println("║  1. Gestionar Categorias     ║");
            System.out.println("║  2. Gestionar Productos      ║");
            System.out.println("║  3. Gestionar Usuarios       ║");
            System.out.println("║  4. Gestionar Pedidos        ║");
            System.out.println("║  5. Reportes                 ║");
            System.out.println("║  0. Salir                    ║");
            System.out.println("╚══════════════════════════════╝");
            System.out.print("Opcion: ");

            switch (leerInt()) {
                case 1 -> menuCategorias();
                case 2 -> menuProductos();
                case 3 -> menuUsuarios();
                case 4 -> menuPedidos();
                case 5 -> menuReportes();
                case 0 -> salir = true;
                default -> System.out.println("Opcion invalida.");
            }
        }

        JPAUtil.close();
        System.out.println("Hasta luego!");
    }

    // ─────────────────────────────────────────────────────────
    // MENU CATEGORIAS
    // ─────────────────────────────────────────────────────────
    static void menuCategorias() {
        boolean volver = false;
        while (!volver) {
            System.out.println("\n── CATEGORIAS ──────────────────");
            System.out.println("1. Alta");
            System.out.println("2. Modificar");
            System.out.println("3. Baja logica");
            System.out.println("4. Listado");
            System.out.println("0. Volver");
            System.out.print("Opcion: ");

            switch (leerInt()) {
                case 1 -> altaCategoria();
                case 2 -> modificarCategoria();
                case 3 -> bajaCategoria();
                case 4 -> listarCategorias();
                case 0 -> volver = true;
                default -> System.out.println("Opcion invalida.");
            }
        }
    }

    static void altaCategoria() {
        System.out.println("\n-- ALTA CATEGORIA --");
        System.out.print("Nombre: ");
        String nombre = scanner.nextLine().trim();
        if (nombre.isEmpty()) {
            System.out.println("Error: el nombre no puede estar vacio.");
            return;
        }

        boolean yaExiste = categoriaRepo.listarActivos().stream()
                .anyMatch(c -> c.getNombre().equalsIgnoreCase(nombre));
        if (yaExiste) {
            System.out.println("Error: ya existe una categoria con ese nombre.");
            return;
        }

        System.out.print("Descripcion: ");
        String descripcion = scanner.nextLine().trim();

        Categoria cat = new Categoria();
        cat.setNombre(nombre);
        cat.setDescripcion(descripcion);
        cat.setEliminado(false);
        cat.setCreatedAt(LocalDateTime.now());

        Categoria guardada = categoriaRepo.guardar(cat);
        System.out.println("Categoria creada con ID: " + guardada.getId());
    }

    static void modificarCategoria() {
        System.out.println("\n-- MODIFICAR CATEGORIA --");
        listarCategorias();
        System.out.print("ID a modificar: ");
        Long id = leerLong();

        Optional<Categoria> opt = categoriaRepo.buscarPorId(id);
        if (opt.isEmpty() || opt.get().isEliminado()) {
            System.out.println("Error: categoria no encontrada o dada de baja.");
            return;
        }

        Categoria cat = opt.get();
        System.out.println("Valores actuales → Nombre: " + cat.getNombre()
                + " | Descripcion: " + cat.getDescripcion());

        System.out.print("Nuevo nombre (Enter para mantener): ");
        String nombre = scanner.nextLine().trim();
        if (!nombre.isEmpty()) cat.setNombre(nombre);

        System.out.print("Nueva descripcion (Enter para mantener): ");
        String desc = scanner.nextLine().trim();
        if (!desc.isEmpty()) cat.setDescripcion(desc);

        categoriaRepo.guardar(cat);
        System.out.println("Categoria actualizada correctamente.");
    }

    static void bajaCategoria() {
        System.out.println("\n-- BAJA CATEGORIA --");
        listarCategorias();
        System.out.print("ID a dar de baja: ");
        Long id = leerLong();

        Optional<Categoria> opt = categoriaRepo.buscarPorId(id);
        if (opt.isEmpty() || opt.get().isEliminado()) {
            System.out.println("Error: categoria no encontrada o ya dada de baja.");
            return;
        }

        boolean ok = categoriaRepo.eliminarLogico(id);
        if (ok) {
            System.out.println("Categoria '" + opt.get().getNombre() + "' dada de baja.");
        }
    }

    static void listarCategorias() {
        List<Categoria> lista = categoriaRepo.listarActivos();
        if (lista.isEmpty()) {
            System.out.println("No hay categorias activas.");
            return;
        }
        System.out.println("\n ID  | Nombre              | Descripcion");
        System.out.println("-----|---------------------|--------------------");
        lista.forEach(c -> System.out.printf(" %-3d | %-19s | %s%n",
                c.getId(), c.getNombre(), c.getDescripcion()));
    }

    // ─────────────────────────────────────────────────────────
    // MENU PRODUCTOS
    // ─────────────────────────────────────────────────────────
    static void menuProductos() {
        boolean volver = false;
        while (!volver) {
            System.out.println("\n── PRODUCTOS ───────────────────");
            System.out.println("1. Alta");
            System.out.println("2. Modificar");
            System.out.println("3. Baja logica");
            System.out.println("4. Listado");
            System.out.println("0. Volver");
            System.out.print("Opcion: ");

            switch (leerInt()) {
                case 1 -> altaProducto();
                case 2 -> modificarProducto();
                case 3 -> bajaProducto();
                case 4 -> listarProductos();
                case 0 -> volver = true;
                default -> System.out.println("Opcion invalida.");
            }
        }
    }

    static void altaProducto() {
        System.out.println("\n-- ALTA PRODUCTO --");
        List<Categoria> categorias = categoriaRepo.listarActivos();
        if (categorias.isEmpty()) {
            System.out.println("Error: no hay categorias activas. Cree una primero.");
            return;
        }

        listarCategorias();
        System.out.print("ID de categoria: ");
        Long catId = leerLong();
        Optional<Categoria> catOpt = categoriaRepo.buscarPorId(catId);
        if (catOpt.isEmpty() || catOpt.get().isEliminado()) {
            System.out.println("Error: categoria invalida.");
            return;
        }

        System.out.print("Nombre: ");
        String nombre = scanner.nextLine().trim();
        if (nombre.isEmpty()) {
            System.out.println("Error: el nombre no puede estar vacio.");
            return;
        }

        System.out.print("Descripcion: ");
        String descripcion = scanner.nextLine().trim();

        System.out.print("Precio: ");
        double precio = leerDouble();
        if (precio <= 0) {
            System.out.println("Error: el precio debe ser mayor a 0.");
            return;
        }

        System.out.print("Stock: ");
        int stock = leerInt();
        if (stock < 0) {
            System.out.println("Error: el stock no puede ser negativo.");
            return;
        }

        System.out.print("Imagen (Enter para omitir): ");
        String imagen = scanner.nextLine().trim();

        System.out.print("Disponible (S/N, default S): ");
        String dispStr = scanner.nextLine().trim();
        boolean disponible = !dispStr.equalsIgnoreCase("N");

        Producto p = new Producto();
        p.setNombre(nombre);
        p.setDescripcion(descripcion);
        p.setPrecio(precio);
        p.setStock(stock);
        p.setImagen(imagen.isEmpty() ? null : imagen);
        p.setDisponible(disponible);
        p.setCategoria(catOpt.get());
        p.setEliminado(false);
        p.setCreatedAt(LocalDateTime.now());

        Producto guardado = productoRepo.guardar(p);
        System.out.println("Producto creado con ID: " + guardado.getId()
                + " | Categoria: " + catOpt.get().getNombre());
    }

    static void modificarProducto() {
        System.out.println("\n-- MODIFICAR PRODUCTO --");
        listarProductos();
        System.out.print("ID a modificar: ");
        Long id = leerLong();

        Optional<Producto> opt = productoRepo.buscarPorId(id);
        if (opt.isEmpty() || opt.get().isEliminado()) {
            System.out.println("Error: producto no encontrado o dado de baja.");
            return;
        }

        Producto p = opt.get();
        System.out.println("Valores actuales → Nombre: " + p.getNombre()
                + " | Precio: $" + p.getPrecio() + " | Stock: " + p.getStock());

        System.out.print("Nuevo nombre (Enter para mantener): ");
        String nombre = scanner.nextLine().trim();
        if (!nombre.isEmpty()) p.setNombre(nombre);

        System.out.print("Nuevo precio (0 para mantener): ");
        double precio = leerDouble();
        if (precio > 0) p.setPrecio(precio);
        else if (precio < 0) {
            System.out.println("Error: precio invalido.");
            return;
        }

        System.out.print("Nuevo stock (-1 para mantener): ");
        int stock = leerInt();
        if (stock >= 0) p.setStock(stock);
        else if (stock < -1) {
            System.out.println("Error: stock invalido.");
            return;
        }

        productoRepo.guardar(p);
        System.out.println("Producto actualizado correctamente.");
    }

    static void bajaProducto() {
        System.out.println("\n-- BAJA PRODUCTO --");
        listarProductos();
        System.out.print("ID a dar de baja: ");
        Long id = leerLong();

        Optional<Producto> opt = productoRepo.buscarPorId(id);
        if (opt.isEmpty() || opt.get().isEliminado()) {
            System.out.println("Error: producto no encontrado o ya dado de baja.");
            return;
        }

        boolean ok = productoRepo.eliminarLogico(id);
        if (ok) {
            System.out.println("Producto '" + opt.get().getNombre() + "' dado de baja.");
        }
    }

    static void listarProductos() {
        List<Producto> lista = productoRepo.listarActivos();
        if (lista.isEmpty()) {
            System.out.println("No hay productos activos.");
            return;
        }
        System.out.println("\n ID  | Nombre              | Precio   | Stock | Disp | Categoria");
        System.out.println("-----|---------------------|----------|-------|------|----------");
        lista.forEach(p -> System.out.printf(" %-3d | %-19s | $%-7.0f | %-5d | %-4s | %s%n",
                p.getId(), p.getNombre(), p.getPrecio(), p.getStock(),
                p.getDisponible() ? "Si" : "No", p.getCategoria().getNombre()));
    }

    // ─────────────────────────────────────────────────────────
    // MENU USUARIOS
    // ─────────────────────────────────────────────────────────
    static void menuUsuarios() {
        boolean volver = false;
        while (!volver) {
            System.out.println("\n── USUARIOS ────────────────────");
            System.out.println("1. Alta");
            System.out.println("2. Modificar");
            System.out.println("3. Baja logica");
            System.out.println("4. Listado");
            System.out.println("5. Buscar por mail");
            System.out.println("0. Volver");
            System.out.print("Opcion: ");

            switch (leerInt()) {
                case 1 -> altaUsuario();
                case 2 -> modificarUsuario();
                case 3 -> bajaUsuario();
                case 4 -> listarUsuarios();
                case 5 -> buscarUsuarioPorMail();
                case 0 -> volver = true;
                default -> System.out.println("Opcion invalida.");
            }
        }
    }

    static void altaUsuario() {
        System.out.println("\n-- ALTA USUARIO --");

        System.out.print("Nombre: ");
        String nombre = scanner.nextLine().trim();
        if (nombre.isEmpty()) {
            System.out.println("Error: el nombre no puede estar vacio.");
            return;
        }

        System.out.print("Apellido: ");
        String apellido = scanner.nextLine().trim();

        System.out.print("Mail: ");
        String mail = scanner.nextLine().trim();
        if (mail.isEmpty()) {
            System.out.println("Error: el mail no puede estar vacio.");
            return;
        }

        if (usuarioRepo.buscarPorMail(mail).isPresent()) {
            System.out.println("Error: ya existe un usuario con ese mail.");
            return;
        }

        System.out.print("Celular (Enter para omitir): ");
        String celular = scanner.nextLine().trim();

        System.out.print("Contrasenia: ");
        String contrasenia = scanner.nextLine().trim();

        System.out.println("Rol: 1. ADMIN  2. USUARIO");
        System.out.print("Opcion: ");
        int rolOp = leerInt();
        Rol rol = rolOp == 1 ? Rol.ADMIN : Rol.USUARIO;

        Usuario u = new Usuario();
        u.setNombre(nombre);
        u.setApellido(apellido);
        u.setMail(mail);
        u.setCelular(celular.isEmpty() ? null : celular);
        u.setContrasenia(contrasenia);
        u.setRol(rol);
        u.setEliminado(false);
        u.setCreatedAt(LocalDateTime.now());

        Usuario guardado = usuarioRepo.guardar(u);
        System.out.println("Usuario creado con ID: " + guardado.getId());
    }

    static void modificarUsuario() {
        System.out.println("\n-- MODIFICAR USUARIO --");
        listarUsuarios();
        System.out.print("ID a modificar: ");
        Long id = leerLong();

        Optional<Usuario> opt = usuarioRepo.buscarPorId(id);
        if (opt.isEmpty() || opt.get().isEliminado()) {
            System.out.println("Error: usuario no encontrado o dado de baja.");
            return;
        }

        Usuario u = opt.get();
        System.out.println("Valores actuales → " + u.getNombre() + " " + u.getApellido()
                + " | Mail: " + u.getMail() + " | Rol: " + u.getRol());

        System.out.print("Nuevo nombre (Enter para mantener): ");
        String nombre = scanner.nextLine().trim();
        if (!nombre.isEmpty()) u.setNombre(nombre);

        System.out.print("Nuevo apellido (Enter para mantener): ");
        String apellido = scanner.nextLine().trim();
        if (!apellido.isEmpty()) u.setApellido(apellido);

        System.out.print("Nuevo mail (Enter para mantener): ");
        String mail = scanner.nextLine().trim();
        if (!mail.isEmpty()) {
            Optional<Usuario> existente = usuarioRepo.buscarPorMail(mail);
            if (existente.isPresent() && !existente.get().getId().equals(id)) {
                System.out.println("Error: ese mail ya esta en uso.");
                return;
            }
            u.setMail(mail);
        }

        System.out.print("Nuevo celular (Enter para mantener): ");
        String celular = scanner.nextLine().trim();
        if (!celular.isEmpty()) u.setCelular(celular);

        System.out.print("Nueva contrasenia (Enter para mantener): ");
        String contrasenia = scanner.nextLine().trim();
        if (!contrasenia.isEmpty()) u.setContrasenia(contrasenia);

        usuarioRepo.guardar(u);
        System.out.println("Usuario actualizado correctamente.");
    }

    static void bajaUsuario() {
        System.out.println("\n-- BAJA USUARIO --");
        listarUsuarios();
        System.out.print("ID a dar de baja: ");
        Long id = leerLong();

        Optional<Usuario> opt = usuarioRepo.buscarPorId(id);
        if (opt.isEmpty() || opt.get().isEliminado()) {
            System.out.println("Error: usuario no encontrado o ya dado de baja.");
            return;
        }

        boolean ok = usuarioRepo.eliminarLogico(id);
        if (ok) {
            Usuario u = opt.get();
            System.out.println("Usuario '" + u.getNombre() + " " + u.getApellido() + "' dado de baja.");
        }
    }

    static void listarUsuarios() {
        List<Usuario> lista = usuarioRepo.listarActivos();
        if (lista.isEmpty()) {
            System.out.println("No hay usuarios activos.");
            return;
        }
        System.out.println("\n ID  | Nombre              | Mail                     | Rol");
        System.out.println("-----|---------------------|--------------------------|--------");
        lista.forEach(u -> System.out.printf(" %-3d | %-19s | %-24s | %s%n",
                u.getId(), u.getNombre() + " " + u.getApellido(),
                u.getMail(), u.getRol()));
    }

    static void buscarUsuarioPorMail() {
        System.out.println("\n-- BUSCAR USUARIO POR MAIL --");
        System.out.print("Mail: ");
        String mail = scanner.nextLine().trim();

        Optional<Usuario> opt = usuarioRepo.buscarPorMail(mail);
        if (opt.isEmpty()) {
            System.out.println("No existe usuario activo con ese mail.");
            return;
        }

        Usuario u = opt.get();
        System.out.println("\nUsuario encontrado:");
        System.out.println("  ID:       " + u.getId());
        System.out.println("  Nombre:   " + u.getNombre() + " " + u.getApellido());
        System.out.println("  Mail:     " + u.getMail());
        System.out.println("  Celular:  " + u.getCelular());
        System.out.println("  Rol:      " + u.getRol());
    }

    // ─────────────────────────────────────────────────────────
    // MENU PEDIDOS
    // ─────────────────────────────────────────────────────────
    static void menuPedidos() {
        boolean volver = false;
        while (!volver) {
            System.out.println("\n── PEDIDOS ─────────────────────");
            System.out.println("1. Alta de pedido");
            System.out.println("2. Cambiar estado");
            System.out.println("3. Baja logica");
            System.out.println("4. Listado");
            System.out.println("5. Pedidos por usuario");
            System.out.println("6. Pedidos por estado");
            System.out.println("0. Volver");
            System.out.print("Opcion: ");

            switch (leerInt()) {
                case 1 -> altaPedido();
                case 2 -> cambiarEstadoPedido();
                case 3 -> bajaPedido();
                case 4 -> listarPedidos();
                case 5 -> pedidosPorUsuario();
                case 6 -> pedidosPorEstado();
                case 0 -> volver = true;
                default -> System.out.println("Opcion invalida.");
            }
        }
    }

    static void altaPedido() {
        System.out.println("\n-- ALTA DE PEDIDO --");

        // Seleccionar usuario
        List<Usuario> usuarios = usuarioRepo.listarActivos();
        if (usuarios.isEmpty()) {
            System.out.println("Error: no hay usuarios activos. Cree uno primero.");
            return;
        }
        listarUsuarios();
        System.out.print("ID de usuario: ");
        Long usuarioId = leerLong();
        Optional<Usuario> usuOpt = usuarioRepo.buscarPorId(usuarioId);
        if (usuOpt.isEmpty() || usuOpt.get().isEliminado()) {
            System.out.println("Error: usuario invalido.");
            return;
        }

        // Seleccionar forma de pago
        System.out.println("Forma de pago: 1. TARJETA  2. TRANSFERENCIA  3. EFECTIVO");
        System.out.print("Opcion: ");
        int pagoOp = leerInt();
        FormaPago formaPago = switch (pagoOp) {
            case 1 -> FormaPago.TARJETA;
            case 2 -> FormaPago.TRANSFERENCIA;
            case 3 -> FormaPago.EFECTIVO;
            default -> FormaPago.EFECTIVO;
        };

        // Lista temporal de productos a agregar (solo IDs y cantidades)
        record ItemTemporal(Long productoId, int cantidad) {}
        List<ItemTemporal> itemsTemp = new ArrayList<>();

        // Ciclo para agregar productos
        boolean agregando = true;
        while (agregando) {
            listarProductos();
            System.out.print("ID de producto a agregar (0 para terminar): ");
            Long prodId = leerLong();
            if (prodId == 0) break;

            Optional<Producto> prodOpt = productoRepo.buscarPorId(prodId);
            if (prodOpt.isEmpty() || prodOpt.get().isEliminado()) {
                System.out.println("Error: producto no encontrado.");
                continue;
            }

            Producto prod = prodOpt.get();
            if (!prod.getDisponible()) {
                System.out.println("Error: el producto no esta disponible.");
                continue;
            }

            System.out.print("Cantidad (stock disponible: " + prod.getStock() + "): ");
            int cantidad = leerInt();
            if (cantidad <= 0) {
                System.out.println("Error: la cantidad debe ser mayor a 0.");
                continue;
            }
            if (cantidad > prod.getStock()) {
                System.out.println("Error: stock insuficiente. Disponible: " + prod.getStock());
                continue;
            }

            itemsTemp.add(new ItemTemporal(prodId, cantidad));
            System.out.println("Producto agregado: " + prod.getNombre() + " x" + cantidad);

            System.out.print("Agregar otro producto? (S/N): ");
            String resp = scanner.nextLine().trim();
            if (resp.equalsIgnoreCase("N")) agregando = false;
        }

        if (itemsTemp.isEmpty()) {
            System.out.println("Error: el pedido debe tener al menos un producto.");
            return;
        }

        // Persistir todo en una sola transaccion
        jakarta.persistence.EntityManager em = JPAUtil.getEntityManagerFactory().createEntityManager();
        try {
            em.getTransaction().begin();

            Usuario usuario = em.find(Usuario.class, usuarioId);
            Pedido pedido = new Pedido();
            pedido.setFecha(LocalDate.now());
            pedido.setEstado(Estado.PENDIENTE);
            pedido.setFormaPago(formaPago);
            pedido.setTotal(0.0);
            pedido.setEliminado(false);
            pedido.setCreatedAt(LocalDateTime.now());

            for (ItemTemporal item : itemsTemp) {
                Producto prod = em.find(Producto.class, item.productoId());
                pedido.addDetallePedido(item.cantidad(), prod);
                prod.setStock(prod.getStock() - item.cantidad());
            }

            pedido.calcularTotal();
            em.persist(pedido);

            usuario.addPedido(pedido);

            em.getTransaction().commit();

            System.out.println("\nPedido creado exitosamente!");
            System.out.println("  ID:         " + pedido.getId());
            System.out.println("  Fecha:      " + pedido.getFecha());
            System.out.println("  Usuario:    " + usuario.getNombre() + " " + usuario.getApellido());
            System.out.println("  Forma pago: " + pedido.getFormaPago());
            System.out.println("  Detalles:");
            for (DetallePedido d : pedido.getDetalles()) {
                System.out.printf("    - %-20s x%-3d  Subtotal: $%.0f%n",
                        d.getProducto().getNombre(), d.getCantidad(), d.getSubtotal());
            }
            System.out.printf("  TOTAL: $%.0f%n", pedido.getTotal());

        } catch (Exception e) {
            em.getTransaction().rollback();
            System.out.println("Error al crear el pedido: " + e.getMessage());
        } finally {
            em.close();
        }
    }

    static void cambiarEstadoPedido() {
        System.out.println("\n-- CAMBIAR ESTADO DE PEDIDO --");
        listarPedidos();
        System.out.print("ID del pedido: ");
        Long id = leerLong();

        Optional<Pedido> opt = pedidoRepo.buscarPorId(id);
        if (opt.isEmpty() || opt.get().isEliminado()) {
            System.out.println("Error: pedido no encontrado o dado de baja.");
            return;
        }

        Pedido pedido = opt.get();
        System.out.println("Estado actual: " + pedido.getEstado());
        System.out.println("Nuevo estado:");
        System.out.println("  1. PENDIENTE");
        System.out.println("  2. CONFIRMADO");
        System.out.println("  3. TERMINADO");
        System.out.println("  4. CANCELADO");
        System.out.print("Opcion: ");

        Estado nuevoEstado = switch (leerInt()) {
            case 1 -> Estado.PENDIENTE;
            case 2 -> Estado.CONFIRMADO;
            case 3 -> Estado.TERMINADO;
            case 4 -> Estado.CANCELADO;
            default -> pedido.getEstado();
        };

        pedido.setEstado(nuevoEstado);
        pedidoRepo.guardar(pedido);
        System.out.println("Pedido #" + id + " actualizado a estado: " + nuevoEstado);
    }

    static void bajaPedido() {
        System.out.println("\n-- BAJA PEDIDO --");
        listarPedidos();
        System.out.print("ID a dar de baja: ");
        Long id = leerLong();

        Optional<Pedido> opt = pedidoRepo.buscarPorId(id);
        if (opt.isEmpty() || opt.get().isEliminado()) {
            System.out.println("Error: pedido no encontrado o ya dado de baja.");
            return;
        }

        Pedido pedido = opt.get();
        boolean ok = pedidoRepo.eliminarLogico(id);
        if (ok) {
            System.out.printf("Pedido #%d dado de baja. Total: $%.0f%n",
                    pedido.getId(), pedido.getTotal());
        }
    }

    static void listarPedidos() {
        List<Pedido> lista = pedidoRepo.listarActivos();
        if (lista.isEmpty()) {
            System.out.println("No hay pedidos activos.");
            return;
        }
        System.out.println("\n ID  | Fecha      | Estado      | Forma Pago    | Total");
        System.out.println("-----|------------|-------------|---------------|-------");
        lista.forEach(p -> System.out.printf(" %-3d | %-10s | %-11s | %-13s | $%.0f%n",
                p.getId(), p.getFecha(), p.getEstado(),
                p.getFormaPago(), p.getTotal()));
    }

    static void pedidosPorUsuario() {
        System.out.println("\n-- PEDIDOS POR USUARIO --");
        listarUsuarios();
        System.out.print("ID de usuario: ");
        Long id = leerLong();

        Optional<Usuario> opt = usuarioRepo.buscarPorId(id);
        if (opt.isEmpty() || opt.get().isEliminado()) {
            System.out.println("Error: usuario no encontrado.");
            return;
        }

        List<Pedido> pedidos = pedidoRepo.buscarPorUsuario(id);
        if (pedidos.isEmpty()) {
            System.out.println("El usuario no tiene pedidos activos.");
            return;
        }

        System.out.println("\nPedidos de " + opt.get().getNombre() + " " + opt.get().getApellido() + ":");
        System.out.println(" ID  | Fecha      | Estado      | Forma Pago    | Total");
        System.out.println("-----|------------|-------------|---------------|-------");
        pedidos.forEach(p -> System.out.printf(" %-3d | %-10s | %-11s | %-13s | $%.0f%n",
                p.getId(), p.getFecha(), p.getEstado(),
                p.getFormaPago(), p.getTotal()));
    }

    static void pedidosPorEstado() {
        System.out.println("\n-- PEDIDOS POR ESTADO --");
        System.out.println("1. PENDIENTE");
        System.out.println("2. CONFIRMADO");
        System.out.println("3. TERMINADO");
        System.out.println("4. CANCELADO");
        System.out.print("Opcion: ");

        Estado estado = switch (leerInt()) {
            case 1 -> Estado.PENDIENTE;
            case 2 -> Estado.CONFIRMADO;
            case 3 -> Estado.TERMINADO;
            case 4 -> Estado.CANCELADO;
            default -> Estado.PENDIENTE;
        };

        List<Pedido> pedidos = pedidoRepo.buscarPorEstado(estado);
        if (pedidos.isEmpty()) {
            System.out.println("No hay pedidos con estado " + estado + ".");
            return;
        }

        System.out.println("\nPedidos con estado " + estado + ":");
        System.out.println(" ID  | Fecha      | Total");
        System.out.println("-----|------------|-------");
        pedidos.forEach(p -> System.out.printf(" %-3d | %-10s | $%.0f%n",
                p.getId(), p.getFecha(), p.getTotal()));
    }

    // ─────────────────────────────────────────────────────────
    // MENU REPORTES
    // ─────────────────────────────────────────────────────────
    static void menuReportes() {
        boolean volver = false;
        while (!volver) {
            System.out.println("\n── REPORTES ────────────────────");
            System.out.println("1. Productos por categoria");
            System.out.println("2. Pedidos por usuario");
            System.out.println("3. Pedidos por estado");
            System.out.println("4. Total facturado");
            System.out.println("0. Volver");
            System.out.print("Opcion: ");

            switch (leerInt()) {
                case 1 -> productosPorCategoria();
                case 2 -> pedidosPorUsuario();
                case 3 -> pedidosPorEstado();
                case 4 -> totalFacturado();
                case 0 -> volver = true;
                default -> System.out.println("Opcion invalida.");
            }
        }
    }

    static void productosPorCategoria() {
        System.out.println("\n-- PRODUCTOS POR CATEGORIA --");
        listarCategorias();
        System.out.print("ID de categoria: ");
        Long id = leerLong();

        Optional<Categoria> opt = categoriaRepo.buscarPorId(id);
        if (opt.isEmpty() || opt.get().isEliminado()) {
            System.out.println("Error: categoria no encontrada.");
            return;
        }

        List<Producto> productos = productoRepo.buscarPorCategoria(id);
        if (productos.isEmpty()) {
            System.out.println("No hay productos activos en '" + opt.get().getNombre() + "'.");
            return;
        }

        System.out.println("\nProductos de '" + opt.get().getNombre() + "':");
        System.out.println(" ID  | Nombre              | Precio   | Stock");
        System.out.println("-----|---------------------|----------|------");
        productos.forEach(p -> System.out.printf(" %-3d | %-19s | $%-7.0f | %d%n",
                p.getId(), p.getNombre(), p.getPrecio(), p.getStock()));
    }

    static void totalFacturado() {
        List<Pedido> terminados = pedidoRepo.buscarPorEstado(Estado.TERMINADO);
        double total = terminados.stream()
                .mapToDouble(p -> p.getTotal() != null ? p.getTotal() : 0)
                .sum();
        System.out.println("\nTotal facturado: " + String.format(Locale.US, "$%.2f", total));
    }

    // ─────────────────────────────────────────────────────────
    // UTILIDADES DE LECTURA
    // ─────────────────────────────────────────────────────────
    static int leerInt() {
        try {
            return Integer.parseInt(scanner.nextLine().trim());
        } catch (NumberFormatException e) {
            return -1;
        }
    }

    static Long leerLong() {
        try {
            return Long.parseLong(scanner.nextLine().trim());
        } catch (NumberFormatException e) {
            return -1L;
        }
    }

    static double leerDouble() {
        try {
            return Double.parseDouble(scanner.nextLine().trim());
        } catch (NumberFormatException e) {
            return -1;
        }
    }
}