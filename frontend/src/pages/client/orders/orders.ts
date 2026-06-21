import type { Pedido, EstadoPedido } from "../../../types/pedidos"
import type { Product } from "../../../types/product"
import { getUser, getPedidosLS } from "../../../utils/localStorage"
import { logout } from "../../../utils/auth"
import { navigate } from "../../../utils/navigate"

const user = getUser()
if (!user) navigate("/src/pages/auth/login/login.html")

document.getElementById("logoutButton")?.addEventListener("click", () => logout())
const spanNombre = document.getElementById("usuario-nombre")
if (spanNombre && user) spanNombre.textContent = user.nombre

// Badge de color según estado
const getBadgeEstado = (estado: EstadoPedido): string => {
    const badges: Record<EstadoPedido, string> = {
        PENDIENTE:  '<span class="badge badge-pendiente">PENDIENTE</span>',
        CONFIRMADO: '<span class="badge badge-confirmado">CONFIRMADO</span>',
        TERMINADO:  '<span class="badge badge-terminado">TERMINADO</span>',
        CANCELADO:  '<span class="badge badge-cancelado">CANCELADO</span>'
    }
    return badges[estado] || estado
}

// Mensaje según estado
const getMensajeEstado = (estado: EstadoPedido): string => {
    const mensajes: Record<EstadoPedido, string> = {
        PENDIENTE:  '⏳ Tu pedido esta siendo procesado.',
        CONFIRMADO: '✅ Tu pedido fue confirmado. Pronto estara listo!',
        TERMINADO:  '🎉 Tu pedido fue entregado. Gracias por tu compra!',
        CANCELADO:  '❌ Este pedido fue cancelado.'
    }
    return mensajes[estado] || ''
}

const listaPedidos = document.getElementById("lista-pedidos")
const sinPedidos   = document.getElementById("sin-pedidos")
const modalOverlay = document.getElementById("modal-overlay")
const modalBody    = document.getElementById("modal-body")
const selectFiltro = document.getElementById("filtro-estado") as HTMLSelectElement

let todosMisPedidos: Pedido[] = []
let productosCache: Product[] = []

const renderCards = (pedidos: Pedido[]) => {
    if (!listaPedidos) return
    listaPedidos.innerHTML = ""

    if (pedidos.length === 0) {
        listaPedidos.innerHTML = "<p class='estado-vacio'>No hay pedidos con ese estado.</p>"
        return
    }

    pedidos.forEach(pedido => {
        const primeros = pedido.detalles.slice(0, 3)
        const resumenProds = primeros.map(d => {
            const prod = productosCache.find(p => p.id === d.idProducto)
            return `• ${prod?.nombre || "Producto"} (x${d.cantidad})`
        }).join("<br>")
        const extra = pedido.detalles.length > 3
            ? `<br><small>+ ${pedido.detalles.length - 3} mas</small>` : ""

        const card = document.createElement("div")
        card.classList.add("pedido-card")
        card.innerHTML = `
            <div class="pedido-header">
                <div>
                    <strong>Pedido #${pedido.id}</strong>
                    <small>📅 ${pedido.fecha}</small>
                </div>
                ${getBadgeEstado(pedido.estado)}
            </div>
            <div class="pedido-resumen-prods">${resumenProds}${extra}</div>
            <div class="pedido-footer">
                <span class="pedido-total">$${pedido.total.toLocaleString()}</span>
                <button class="btn-ver-detalle" data-id="${pedido.id}">Ver detalle</button>
            </div>
        `
        listaPedidos.appendChild(card)
    })

    document.querySelectorAll<HTMLButtonElement>(".btn-ver-detalle").forEach(btn => {
        btn.addEventListener("click", () => {
            abrirModal(parseInt(btn.dataset.id!), pedidos)
        })
    })
}

const abrirModal = (id: number, pedidos: Pedido[]) => {
    const pedido = pedidos.find(p => p.id === id)
    if (!pedido || !modalBody) return

    const filasProductos = pedido.detalles.map(d => {
        const prod = productosCache.find(p => p.id === d.idProducto)
        return `
            <tr>
                <td>${prod?.nombre || "Producto"}</td>
                <td>x${d.cantidad}</td>
                <td>$${d.subtotal.toLocaleString()}</td>
            </tr>
        `
    }).join("")

    const subtotal = pedido.detalles.reduce((s, d) => s + d.subtotal, 0)
    const envio = pedido.total - subtotal

    modalBody.innerHTML = `
        <div class="modal-estado">
            ${getBadgeEstado(pedido.estado)}
            <p>📅 ${pedido.fecha}</p>
            <p>💳 ${pedido.formaPago}</p>
        </div>
        <h4>Productos</h4>
        <table class="tabla-modal">
            <thead>
                <tr><th>Producto</th><th>Cantidad</th><th>Subtotal</th></tr>
            </thead>
            <tbody>${filasProductos}</tbody>
        </table>
        <div class="modal-totales">
            <p>Subtotal: $${subtotal.toLocaleString()}</p>
            <p>Envio: $${envio.toLocaleString()}</p>
            <p><strong>Total: $${pedido.total.toLocaleString()}</strong></p>
        </div>
        <p class="mensaje-estado">${getMensajeEstado(pedido.estado)}</p>
    `
    if (modalOverlay) modalOverlay.style.display = "flex"
}

document.getElementById("modal-cerrar")?.addEventListener("click", () => {
    if (modalOverlay) modalOverlay.style.display = "none"
})
modalOverlay?.addEventListener("click", e => {
    if (e.target === modalOverlay) modalOverlay.style.display = "none"
})

selectFiltro?.addEventListener("change", () => {
    const val = selectFiltro.value as EstadoPedido | ""
    const filtrados = val ? todosMisPedidos.filter(p => p.estado === val) : todosMisPedidos
    renderCards(filtrados)
})

const cargarPedidos = async () => {
    if (!user) return

    const [resP, resProd] = await Promise.all([
        fetch("/data/pedidos.json"),
        fetch("/data/productos.json")
    ])
    const pedidosJSON: Pedido[] = await resP.json()
    productosCache = await resProd.json()

    const pedidosLS = getPedidosLS()

    // Unir JSON + localStorage y filtrar por usuario
    const todos = [...pedidosJSON, ...pedidosLS]
    todosMisPedidos = todos.filter(p => p.idUsuario === user!.id)

    if (todosMisPedidos.length === 0) {
        if (sinPedidos) sinPedidos.style.display = "block"
        return
    }

    renderCards(todosMisPedidos)
}

cargarPedidos()