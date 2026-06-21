import type { Product } from "../../../types/product"
import type { ICategoria } from "../../../types/categoria"
import { checkAuthUser, logout } from "../../../utils/auth"

checkAuthUser(
    "/src/pages/auth/login/login.html",
    "/src/pages/store/home/home.html",
    "ADMIN"
)
document.getElementById("logoutButton")?.addEventListener("click", () => logout())

let productos:  Product[]    = []
let categorias: ICategoria[] = []

const tbody          = document.getElementById("tbody-productos")
const modalOverlay   = document.getElementById("modal-overlay") as HTMLElement
const modalTitulo    = document.getElementById("modal-titulo") as HTMLElement
const formProd       = document.getElementById("form-producto") as HTMLFormElement
const inputNombre    = document.getElementById("prod-nombre") as HTMLInputElement
const inputDesc      = document.getElementById("prod-descripcion") as HTMLTextAreaElement
const inputPrecio    = document.getElementById("prod-precio") as HTMLInputElement
const inputStock     = document.getElementById("prod-stock") as HTMLInputElement
const selectCat      = document.getElementById("prod-categoria") as HTMLSelectElement
const inputImagen    = document.getElementById("prod-imagen") as HTMLInputElement
const checkDisponible = document.getElementById("prod-disponible") as HTMLInputElement
const btnNuevo       = document.getElementById("btn-nuevo-producto") as HTMLButtonElement
const btnCerrar      = document.getElementById("btn-cerrar-modal") as HTMLButtonElement

let editandoId: number | null = null

// ── Render tabla ───────────────────────────────────────
const renderTabla = () => {
    if (!tbody) return
    tbody.innerHTML = ""
    const activos = productos.filter(p => !p.eliminado)

    activos.forEach(prod => {
        const catNombre = categorias.find(c => c.id === prod.categoriaId)?.nombre || "-"
        const tr = document.createElement("tr")
        tr.innerHTML = `
            <td>${prod.id}</td>
            <td><img src="${prod.imagen}" alt="${prod.nombre}" width="60" style="border-radius:4px"></td>
            <td>${prod.nombre}</td>
            <td>${prod.descripcion}</td>
            <td>$${prod.precio.toLocaleString()}</td>
            <td>${catNombre}</td>
            <td>${prod.stock}</td>
            <td>${prod.disponible
                ? '<span class="badge badge-terminado">Activo</span>'
                : '<span class="badge badge-cancelado">Inactivo</span>'
            }</td>
            <td>
                <button class="btn-editar" data-id="${prod.id}">Editar</button>
                <button class="btn-eliminar" data-id="${prod.id}">Eliminar</button>
            </td>
        `
        tbody.appendChild(tr)
    })

    document.querySelectorAll<HTMLButtonElement>(".btn-editar").forEach(btn => {
        btn.addEventListener("click", () => abrirModalEditar(parseInt(btn.dataset.id!)))
    })
    document.querySelectorAll<HTMLButtonElement>(".btn-eliminar").forEach(btn => {
        btn.addEventListener("click", () => eliminarProducto(parseInt(btn.dataset.id!)))
    })
}

// ── Llenar select de categorías ────────────────────────
const llenarSelectCategorias = () => {
    selectCat.innerHTML = `<option value="">Selecciona una categoria</option>`
    categorias.filter(c => !c.eliminado).forEach(cat => {
        selectCat.innerHTML += `<option value="${cat.id}">${cat.nombre}</option>`
    })
}

// ── Abrir modal nuevo ──────────────────────────────────
btnNuevo?.addEventListener("click", () => {
    editandoId = null
    modalTitulo.textContent = "Nuevo Producto"
    formProd.reset()
    llenarSelectCategorias()
    modalOverlay.style.display = "flex"
})

// ── Abrir modal editar ─────────────────────────────────
const abrirModalEditar = (id: number) => {
    const prod = productos.find(p => p.id === id)
    if (!prod) return
    editandoId = id
    modalTitulo.textContent = "Editar Producto"
    llenarSelectCategorias()
    inputNombre.value       = prod.nombre
    inputDesc.value         = prod.descripcion
    inputPrecio.value       = prod.precio.toString()
    inputStock.value        = prod.stock.toString()
    selectCat.value         = prod.categoriaId.toString()
    inputImagen.value       = prod.imagen
    checkDisponible.checked = prod.disponible
    modalOverlay.style.display = "flex"
}

// ── Guardar (crear o editar) ───────────────────────────
formProd?.addEventListener("submit", (e: SubmitEvent) => {
    e.preventDefault()
    const nombre = inputNombre.value.trim()
    const desc   = inputDesc.value.trim()
    const precio = parseFloat(inputPrecio.value)
    const stock  = parseInt(inputStock.value)
    const catId  = parseInt(selectCat.value)
    const imagen = inputImagen.value.trim()
    const disp   = checkDisponible.checked

    if (!nombre) { alert("El nombre es obligatorio"); return }
    if (isNaN(precio) || precio <= 0) { alert("El precio debe ser mayor a 0"); return }
    if (isNaN(stock)  || stock < 0)   { alert("El stock no puede ser negativo"); return }
    if (!catId) { alert("Selecciona una categoria"); return }

    if (editandoId === null) {
        const nuevo: Product = {
            id: Date.now(),
            nombre, descripcion: desc, precio, stock,
            imagen, disponible: disp, eliminado: false, categoriaId: catId
        }
        productos.push(nuevo)
    } else {
        const prod = productos.find(p => p.id === editandoId)
        if (prod) {
            prod.nombre      = nombre
            prod.descripcion = desc
            prod.precio      = precio
            prod.stock       = stock
            prod.categoriaId = catId
            prod.imagen      = imagen
            prod.disponible  = disp
        }
    }

    modalOverlay.style.display = "none"
    renderTabla()
})

// ── Eliminar lógico ────────────────────────────────────
const eliminarProducto = (id: number) => {
    const prod = productos.find(p => p.id === id)
    if (!prod) return
    if (!confirm(`¿Dar de baja el producto "${prod.nombre}"?`)) return
    prod.eliminado = true
    renderTabla()
}

btnCerrar?.addEventListener("click", () => { modalOverlay.style.display = "none" })
modalOverlay?.addEventListener("click", e => {
    if (e.target === modalOverlay) modalOverlay.style.display = "none"
})

// ── Cargar datos ───────────────────────────────────────
const cargarDatos = async () => {
    const [resProd, resCat] = await Promise.all([
        fetch("/data/productos.json"),
        fetch("/data/categorias.json")
    ])
    productos  = await resProd.json()
    categorias = await resCat.json()
    renderTabla()
}

cargarDatos()