import { checkAuthUser, logout } from "../../../utils/auth"

checkAuthUser(
    "/src/pages/auth/login/login.html",
    "/src/pages/store/home/home.html",
    "ADMIN"
)

document.getElementById("logoutButton")?.addEventListener("click", () => logout())

const cargarEstadisticas = async () => {
    const [resCat, resProd, resPed] = await Promise.all([
        fetch("/data/categorias.json"),
        fetch("/data/productos.json"),
        fetch("/data/pedidos.json")
    ])
    const categorias = await resCat.json()
    const productos  = await resProd.json()
    const pedidos    = await resPed.json()

    const totalCategorias      = categorias.filter((c: any) => !c.eliminado).length
    const totalProductos       = productos.filter((p: any) => !p.eliminado).length
    const totalPedidos         = pedidos.length
    const productosDisponibles = productos.filter((p: any) => p.disponible && !p.eliminado).length

    // Tarjetas
    const statsContainer = document.getElementById("stats-container")
    if (statsContainer) {
        statsContainer.innerHTML = `
            <div class="stat-card" style="background:#ef4444">
                <h3>Categorias</h3>
                <p class="stat-numero">${totalCategorias}</p>
                <a href="/src/pages/admin/categories/categories.html">Gestionar</a>
            </div>
            <div class="stat-card" style="background:#f97316">
                <h3>Productos</h3>
                <p class="stat-numero">${totalProductos}</p>
                <a href="/src/pages/admin/products/products.html">Gestionar</a>
            </div>
            <div class="stat-card" style="background:#eab308">
                <h3>Pedidos</h3>
                <p class="stat-numero">${totalPedidos}</p>
                <a href="/src/pages/admin/orders/orders.html">Gestionar</a>
            </div>
            <div class="stat-card" style="background:#22c55e">
                <h3>Disponibles</h3>
                <p class="stat-numero">${productosDisponibles}</p>
                <small>productos activos</small>
            </div>
        `
    }

    // Resumen
    const pendientes    = pedidos.filter((p: any) => p.estado === "PENDIENTE").length
    const confirmados   = pedidos.filter((p: any) => p.estado === "CONFIRMADO").length
    const terminados    = pedidos.filter((p: any) => p.estado === "TERMINADO").length
    const cancelados    = pedidos.filter((p: any) => p.estado === "CANCELADO").length
    const prodActivos   = productos.filter((p: any) => p.disponible && !p.eliminado).length
    const prodInactivos = productos.filter((p: any) => !p.disponible && !p.eliminado).length

    const resumenContainer = document.getElementById("resumen-container")
    if (resumenContainer) {
        resumenContainer.innerHTML = `
            <h3>Resumen Rapido</h3>
            <div class="resumen-grid">
                <div class="resumen-item"><span>Categorias activas</span><strong>${totalCategorias}</strong></div>
                <div class="resumen-item"><span>Productos activos</span><strong>${prodActivos}</strong></div>
                <div class="resumen-item"><span>Productos inactivos</span><strong>${prodInactivos}</strong></div>
                <div class="resumen-item"><span>Pedidos pendientes</span><strong>${pendientes}</strong></div>
                <div class="resumen-item"><span>Confirmados</span><strong>${confirmados}</strong></div>
                <div class="resumen-item"><span>Terminados</span><strong>${terminados}</strong></div>
                <div class="resumen-item"><span>Cancelados</span><strong>${cancelados}</strong></div>
            </div>
        `
    }
}

cargarEstadisticas()