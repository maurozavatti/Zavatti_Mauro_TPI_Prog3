import type { CartItem } from "../../../types/product"
import type { Pedido, DetallePedido, FormaPago } from "../../../types/pedidos"
import { getUser, getCarrito, saveCarrito, clearCarrito, getPedidosLS, savePedidosLS } from "../../../utils/localStorage"
import { logout } from "../../../utils/auth"
import { navigate } from "../../../utils/navigate"

const COSTO_ENVIO = 500  // envío fijo — documentado en README

const user = getUser()
if (!user) navigate("/src/pages/auth/login/login.html")

// DOM
const tbodyCarrito     = document.getElementById("tbody-carrito")
const spanSubtotal     = document.getElementById("subtotal")
const spanEnvio        = document.getElementById("envio")
const spanTotal        = document.getElementById("total")
const carritoVacio     = document.getElementById("carrito-vacio")
const carritoContenido = document.getElementById("carrito-contenido")
const btnVaciar        = document.getElementById("btn-vaciar") as HTMLButtonElement
const logoutButton     = document.getElementById("logoutButton") as HTMLButtonElement
const spanNombre       = document.getElementById("usuario-nombre")
const btnProceder      = document.getElementById("btn-proceder") as HTMLButtonElement

// Modal checkout
const modalOverlay     = document.getElementById("modal-checkout") as HTMLElement
const formCheckout     = document.getElementById("form-checkout") as HTMLFormElement
const inputTelefono    = document.getElementById("checkout-telefono") as HTMLInputElement
const selectFormaPago  = document.getElementById("checkout-formapago") as HTMLSelectElement
const modalTotal       = document.getElementById("modal-total")
const btnCerrarModal   = document.getElementById("btn-cerrar-modal") as HTMLButtonElement

if (spanNombre && user) spanNombre.textContent = user.nombre
logoutButton?.addEventListener("click", () => logout())

// ── Calcular subtotal ──────────────────────────────────
const calcularSubtotal = (carrito: CartItem[]): number =>
    carrito.reduce((sum, item) => sum + item.precio * item.cantidad, 0)

// ── Eliminar item ──────────────────────────────────────
const eliminarItem = (id: number) => {
    const carrito = getCarrito().filter(item => item.id !== id)
    saveCarrito(carrito)
    renderCarrito()
}

// ── Cambiar cantidad ───────────────────────────────────
const cambiarCantidad = (id: number, op: "sumar" | "restar") => {
    const carrito = getCarrito()
    const item = carrito.find(i => i.id === id)
    if (!item) return

    if (op === "sumar") {
        if (item.cantidad < item.stock) item.cantidad++
    } else {
        item.cantidad--
        if (item.cantidad === 0) { eliminarItem(id); return }
    }
    saveCarrito(carrito)
    renderCarrito()
}

// ── Render carrito ─────────────────────────────────────
const renderCarrito = () => {
    const carrito = getCarrito()

    if (carrito.length === 0) {
        if (carritoVacio) carritoVacio.style.display = "block"
        if (carritoContenido) carritoContenido.style.display = "none"
        return
    }

    if (carritoVacio) carritoVacio.style.display = "none"
    if (carritoContenido) carritoContenido.style.display = "block"
    if (tbodyCarrito) tbodyCarrito.innerHTML = ""

    carrito.forEach((item: CartItem) => {
        const subtotalItem = item.precio * item.cantidad
        const tr = document.createElement("tr")
        tr.innerHTML = `
            <td>
                <img src="${item.imagen}" alt="${item.nombre}"
                    width="50" style="border-radius:4px; vertical-align:middle; margin-right:8px">
                ${item.nombre}
            </td>
            <td>$${item.precio.toLocaleString()}</td>
            <td>
                <div class="cantidad-control">
                    <button class="btn-restar" data-id="${item.id}">−</button>
                    <span>${item.cantidad}</span>
                    <button class="btn-sumar" data-id="${item.id}">+</button>
                </div>
            </td>
            <td>$${subtotalItem.toLocaleString()}</td>
            <td><button class="btn-eliminar" data-id="${item.id}">🗑️</button></td>
        `
        tbodyCarrito?.appendChild(tr)
    })

    // Eventos botones
    document.querySelectorAll<HTMLButtonElement>(".btn-sumar").forEach(btn => {
        btn.addEventListener("click", () => cambiarCantidad(parseInt(btn.dataset.id!), "sumar"))
    })
    document.querySelectorAll<HTMLButtonElement>(".btn-restar").forEach(btn => {
        btn.addEventListener("click", () => cambiarCantidad(parseInt(btn.dataset.id!), "restar"))
    })
    document.querySelectorAll<HTMLButtonElement>(".btn-eliminar").forEach(btn => {
        btn.addEventListener("click", () => eliminarItem(parseInt(btn.dataset.id!)))
    })

    // Actualizar totales
    const subtotal = calcularSubtotal(carrito)
    const total = subtotal + COSTO_ENVIO
    if (spanSubtotal) spanSubtotal.textContent = `$${subtotal.toLocaleString()}`
    if (spanEnvio) spanEnvio.textContent = `$${COSTO_ENVIO.toLocaleString()}`
    if (spanTotal) spanTotal.textContent = `$${total.toLocaleString()}`
    if (modalTotal) modalTotal.textContent = `$${total.toLocaleString()}`
}

// ── Vaciar carrito ─────────────────────────────────────
btnVaciar?.addEventListener("click", () => {
    clearCarrito()
    renderCarrito()
})

// ── Abrir modal checkout ───────────────────────────────
btnProceder?.addEventListener("click", () => {
    const carrito = getCarrito()
    if (carrito.length === 0) return
    const subtotal = calcularSubtotal(carrito)
    const total = subtotal + COSTO_ENVIO
    if (modalTotal) modalTotal.textContent = `$${total.toLocaleString()}`
    if (modalOverlay) modalOverlay.style.display = "flex"
})

btnCerrarModal?.addEventListener("click", () => {
    if (modalOverlay) modalOverlay.style.display = "none"
})

// ── Confirmar pedido ───────────────────────────────────
formCheckout?.addEventListener("submit", (e: SubmitEvent) => {
    e.preventDefault()

    const telefono = inputTelefono.value.trim()
    const formaPago = selectFormaPago.value as FormaPago

    if (!telefono || !formaPago) return

    const carrito = getCarrito()
    if (!user || carrito.length === 0) return

    const subtotal = calcularSubtotal(carrito)
    const total = subtotal + COSTO_ENVIO

    const detalles: DetallePedido[] = carrito.map(item => ({
        idProducto: item.id,
        cantidad: item.cantidad,
        subtotal: item.precio * item.cantidad
    }))

    const nuevoPedido: Pedido = {
        id: Date.now(),
        fecha: new Date().toISOString().split("T")[0],
        estado: "PENDIENTE",
        total,
        formaPago,
        idUsuario: user!.id,
        detalles
    }

    // Guardar pedido y limpiar carrito
    const pedidos = getPedidosLS()
    pedidos.push(nuevoPedido)
    savePedidosLS(pedidos)
    clearCarrito()

    if (modalOverlay) modalOverlay.style.display = "none"
    navigate("/src/pages/client/orders/orders.html")
})

// Iniciar
renderCarrito()