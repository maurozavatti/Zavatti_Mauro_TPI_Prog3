import type { Pedido, EstadoPedido } from "../../../types/pedidos"
import type { Product } from "../../../types/product"
import { checkAuthUser, logout } from "../../../utils/auth"

checkAuthUser(
    "/src/pages/auth/login/login.html",
    "/src/pages/store/home/home.html",
    "ADMIN"
)
document.getElementById("logoutButton")?.addEventListener("click", () => logout())

let todosPedidos: Pedido[]   = []
let usuarios: any[]          = []
let productosCache: Product[] = []

const listaPedidos  = document.getElementById("lista-pedidos")
const modalOverlay  = document.getElementById("modal-overlay") as HTMLElement
const modalBody     = document.getElementById("modal-body") as HTMLElement
const selectFiltro  = document.getElementById("filtro-estado") as HTMLSelectElement
const btnCerrar     = document.getElementById("btn-cerrar-modal") as HTMLButtonElement

// ── Badge de color ─────────────────────────────────────
const getBadgeEstado = (estado: EstadoPedido): string => {
    const badges: Record<EstadoPedido, string> = {
        PENDIENTE:  '<span class="badge badge-pendiente">PENDIENTE</span>',
        CONFIRMADO: '<span class="badge badge-confirmado">CONFIRMADO</span>',
        TERMINADO:  '<span class="badge badge-terminado">TERMINADO</span>',
        CANCELADO:  '<span class="badge badge-cancelado">CANCELADO</span>'
    }
    return badges[estado] || estado
}

// ── Render cards ───────────────────────────────────────
const renderPedidos = (pedidos: Pedido[]) => {
    if (!listaPedidos) return
    listaPedidos.innerHTML = ""

    if (pedidos.length === 0) {
        listaPedidos.innerHTML = "<p class='estado-vacio'>No hay pedidos con ese estado.</p>"
        return
    }

    // Ordenar por fecha más reciente primero
    const ordenados = [...pedidos].sort((a, b) =>
        new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
    )

    ordenados.forEach(pedido => {
        const usuario = usuarios.find((u: any) => u.id === pedido.idUsuario)
        const nombreCliente = usuario ? `${usuario.nombre} ${usuario.apellido}` : "Cliente"

        const card = document.createElement("div")
        card.classList.add("pedido-card")
        card.innerHTML = `
            <div class="pedido-header">
                <div>
                    <strong>Pedido #${pedido.id}</strong>
                    <small>👤 ${nombreCliente}</small>
                    <small>📅 ${pedido.fecha}</small>
                </div>
                ${getBadgeEstado(pedido.estado)}
            </div>
            <div class="pedido-footer">
                <span class="pedido-total">$${pedido.total.toLocaleString()}</span>
                <button class="btn-ver-detalle" data-id="${pedido.id}">Ver detalle</button>
            </div>
        `
        listaPedidos.appendChild(card)
    })

    document.querySelectorAll<HTMLButtonElement>(".btn-ver-detalle").forEach(btn => {
        btn.addEventListener("click", () => {
            abrirModal(parseInt(btn.dataset.id!), ordenados)
        })
    })
}

// ── Modal detalle ──────────────────────────────────────
const abrirModal = (id: number, pedidos: Pedido[]) => {
    const pedido = pedidos.find(p => p.id === id)
    if (!pedido || !modalBody) return

    const usuario = usuarios.find((u: any) => u.id === pedido.idUsuario)
    const nombreCliente = usuario ? `${usuario.nombre} ${usuario.apellido}` : "Cliente"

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
            <p><strong>Cliente:</strong> ${nombreCliente}</p>
            <p><strong>Fecha:</strong> ${pedido.fecha}</p>
            <p><strong>Forma de pago:</strong> ${pedido.formaPago}</p>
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

        <div class="cambiar-estado">
            <label><strong>Cambiar estado:</strong></label>
            <select id="select-nuevo-estado">
                <option value="PENDIENTE"  ${pedido.estado === "PENDIENTE"  ? "selected" : ""}>Pendiente</option>
                <option value="CONFIRMADO" ${pedido.estado === "CONFIRMADO" ? "selected" : ""}>Confirmado</option>
                <option value="TERMINADO"  ${pedido.estado === "TERMINADO"  ? "selected" : ""}>Terminado</option>
                <option value="CANCELADO"  ${pedido.estado === "CANCELADO"  ? "selected" : ""}>Cancelado</option>
            </select>
            <button id="btn-guardar-estado" class="btn-primary">Guardar cambio</button>
        </div>
    `

    document.getElementById("btn-guardar-estado")?.addEventListener("click", () => {
        const nuevoEstado = (document.getElementById("select-nuevo-estado") as HTMLSelectElement).value as EstadoPedido
        pedido.estado = nuevoEstado
        modalOverlay.style.display = "none"
        renderPedidos(todosPedidos)
    })

    modalOverlay.style.display = "flex"
}

// ── Filtro ─────────────────────────────────────────────
selectFiltro?.addEventListener("change", () => {
    const val = selectFiltro.value as EstadoPedido | ""
    const filtrados = val ? todosPedidos.filter(p => p.estado === val) : todosPedidos
    renderPedidos(filtrados)
})

btnCerrar?.addEventListener("click", () => { modalOverlay.style.display = "none" })
modalOverlay?.addEventListener("click", e => {
    if (e.target === modalOverlay) modalOverlay.style.display = "none"
})

// ── Cargar datos ───────────────────────────────────────
const cargarDatos = async () => {
    const [resPed, resUsu, resProd] = await Promise.all([
        fetch("/data/pedidos.json"),
        fetch("/data/usuarios.json"),
        fetch("/data/productos.json")
    ])
    todosPedidos   = await resPed.json()
    usuarios       = await resUsu.json()
    productosCache = await resProd.json()
    renderPedidos(todosPedidos)
}

cargarDatos()