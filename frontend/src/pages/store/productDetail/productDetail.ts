import type { Product, CartItem } from "../../../types/product"
import { getUser, getCarrito, saveCarrito } from "../../../utils/localStorage"
import { logout } from "../../../utils/auth"
import { navigate } from "../../../utils/navigate"

// Guard
const user = getUser()
if (!user) navigate("/src/pages/auth/login/login.html")

document.getElementById("logoutButton")?.addEventListener("click", () => logout())
document.getElementById("btn-volver")?.addEventListener("click", () => navigate("/src/pages/store/home/home.html"))

// Mostrar nombre usuario
const spanNombre = document.getElementById("usuario-nombre")
if (spanNombre && user) spanNombre.textContent = user.nombre

// Badge carrito
const actualizarBadge = () => {
    const carrito = getCarrito()
    const total = carrito.reduce((acc, item) => acc + item.cantidad, 0)
    const badge = document.getElementById("badge-carrito")
    if (badge) badge.textContent = total.toString()
}

// Obtener ID del producto desde la URL
const params = new URLSearchParams(window.location.search)
const idProducto = parseInt(params.get("id") || "0")
const contenedor = document.getElementById("detalle-contenido")

const cargarDetalle = async () => {
    if (!contenedor) return

    try {
        
        const res = await fetch("/data/productos.json")
        const productos: Product[] = await res.json()
        const producto = productos.find(p => p.id === idProducto)

        if (!producto) {
            contenedor.innerHTML = "<p>Producto no encontrado.</p>"
            return
        }

        const disponibleBadge = producto.disponible && producto.stock > 0
            ? `<span class="badge-disponible">Disponible</span>`
            : `<span class="badge-nodisponible">Sin stock</span>`

        contenedor.innerHTML = `
            <div class="detalle-imagen">
                <img src="${producto.imagen}" alt="${producto.nombre}">
            </div>
            <div class="detalle-info">
                <h1>${producto.nombre}</h1>
                <p class="detalle-precio">$${producto.precio.toLocaleString()}</p>
                ${disponibleBadge}
                <p class="detalle-descripcion">${producto.descripcion}</p>
                <p class="detalle-stock">Stock disponible: <strong>${producto.stock}</strong></p>

                <div class="cantidad-selector">
                    <p>Cantidad:</p>
                    <div class="cantidad-control">
                        <button id="btn-restar">−</button>
                        <span id="cantidad-actual">1</span>
                        <button id="btn-sumar">+</button>
                    </div>
                </div>

                <div class="detalle-botones">
                    <button id="btn-agregar-carrito" ${!producto.disponible || producto.stock === 0 ? "disabled" : ""}>
                        🛒 Agregar al Carrito
                    </button>
                    <button id="btn-volver-2">← Volver</button>
                </div>

                <div id="mensaje-confirmacion" style="display:none" class="toast-confirmacion">
                    ✅ Producto agregado al carrito
                </div>
            </div>
        `

        let cantidad = 1
        const spanCantidad = document.getElementById("cantidad-actual")

        document.getElementById("btn-sumar")?.addEventListener("click", () => {
            if (cantidad < producto.stock) {
                cantidad++
                if (spanCantidad) spanCantidad.textContent = cantidad.toString()
            }
        })

        document.getElementById("btn-restar")?.addEventListener("click", () => {
            if (cantidad > 1) {
                cantidad--
                if (spanCantidad) spanCantidad.textContent = cantidad.toString()
            }
        })

        document.getElementById("btn-agregar-carrito")?.addEventListener("click", () => {
            if (!producto.disponible || producto.stock === 0) return

            const carrito = getCarrito()
            const itemExistente = carrito.find(item => item.id === producto.id)

            if (itemExistente) {
                const nuevaCantidad = itemExistente.cantidad + cantidad
                itemExistente.cantidad = Math.min(nuevaCantidad, producto.stock)
            } else {
                const nuevoItem: CartItem = {
                    id: producto.id,
                    nombre: producto.nombre,
                    precio: producto.precio,
                    cantidad,
                    imagen: producto.imagen,
                    stock: producto.stock
                }
                carrito.push(nuevoItem)
            }

            saveCarrito(carrito)
            actualizarBadge()

            const msg = document.getElementById("mensaje-confirmacion")
            if (msg) {
                msg.style.display = "block"
                setTimeout(() => msg.style.display = "none", 2500)
            }
        })

        document.getElementById("btn-volver-2")?.addEventListener("click", () => {
            navigate("/src/pages/store/home/home.html")
        })

    } catch (error) {
        contenedor.innerHTML = "<p>Error al cargar el producto.</p>"
    }
}

cargarDetalle()
actualizarBadge()