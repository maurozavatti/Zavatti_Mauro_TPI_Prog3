import type { ICategoria } from "../../../types/categoria"
import { checkAuthUser, logout } from "../../../utils/auth"

checkAuthUser(
    "/src/pages/auth/login/login.html",
    "/src/pages/store/home/home.html",
    "ADMIN"
)
document.getElementById("logoutButton")?.addEventListener("click", () => logout())

let categorias: ICategoria[] = []

const tbody        = document.getElementById("tbody-categorias")
const modalOverlay = document.getElementById("modal-overlay") as HTMLElement
const modalTitulo  = document.getElementById("modal-titulo") as HTMLElement
const formCat      = document.getElementById("form-categoria") as HTMLFormElement
const inputNombre  = document.getElementById("cat-nombre") as HTMLInputElement
const inputDesc    = document.getElementById("cat-descripcion") as HTMLTextAreaElement
const inputImagen  = document.getElementById("cat-imagen") as HTMLInputElement
const btnNueva     = document.getElementById("btn-nueva-categoria") as HTMLButtonElement
const btnCerrar    = document.getElementById("btn-cerrar-modal") as HTMLButtonElement

let editandoId: number | null = null

// ── Render tabla ───────────────────────────────────────
const renderTabla = () => {
    if (!tbody) return
    tbody.innerHTML = ""
    const activas = categorias.filter(c => !c.eliminado)

    activas.forEach(cat => {
        const tr = document.createElement("tr")
        tr.innerHTML = `
            <td>${cat.id}</td>
            <td><img src="${cat.imagen || ''}" alt="" width="50" style="border-radius:4px"></td>
            <td>${cat.nombre}</td>
            <td>${cat.descripcion}</td>
            <td>
                <button class="btn-editar" data-id="${cat.id}">Editar</button>
                <button class="btn-eliminar" data-id="${cat.id}">Eliminar</button>
            </td>
        `
        tbody.appendChild(tr)
    })

    document.querySelectorAll<HTMLButtonElement>(".btn-editar").forEach(btn => {
        btn.addEventListener("click", () => abrirModalEditar(parseInt(btn.dataset.id!)))
    })
    document.querySelectorAll<HTMLButtonElement>(".btn-eliminar").forEach(btn => {
        btn.addEventListener("click", () => eliminarCategoria(parseInt(btn.dataset.id!)))
    })
}

// ── Abrir modal nueva ──────────────────────────────────
btnNueva?.addEventListener("click", () => {
    editandoId = null
    modalTitulo.textContent = "Nueva Categoria"
    formCat.reset()
    modalOverlay.style.display = "flex"
})

// ── Abrir modal editar ─────────────────────────────────
const abrirModalEditar = (id: number) => {
    const cat = categorias.find(c => c.id === id)
    if (!cat) return
    editandoId = id
    modalTitulo.textContent = "Editar Categoria"
    inputNombre.value = cat.nombre
    inputDesc.value   = cat.descripcion
    inputImagen.value = cat.imagen || ""
    modalOverlay.style.display = "flex"
}

// ── Guardar (crear o editar) ───────────────────────────
formCat?.addEventListener("submit", (e: SubmitEvent) => {
    e.preventDefault()
    const nombre = inputNombre.value.trim()
    const desc   = inputDesc.value.trim()
    const imagen = inputImagen.value.trim()

    if (!nombre) { alert("El nombre es obligatorio"); return }

    if (editandoId === null) {
        const nuevo: ICategoria = {
            id: Date.now(),
            nombre,
            descripcion: desc,
            imagen,
            eliminado: false
        }
        categorias.push(nuevo)
    } else {
        const cat = categorias.find(c => c.id === editandoId)
        if (cat) {
            cat.nombre      = nombre
            cat.descripcion = desc
            cat.imagen      = imagen
        }
    }

    modalOverlay.style.display = "none"
    renderTabla()
})

// ── Eliminar lógico ────────────────────────────────────
const eliminarCategoria = (id: number) => {
    const cat = categorias.find(c => c.id === id)
    if (!cat) return
    if (!confirm(`¿Dar de baja la categoria "${cat.nombre}"?`)) return
    cat.eliminado = true
    renderTabla()
}

btnCerrar?.addEventListener("click", () => {
    modalOverlay.style.display = "none"
})
modalOverlay?.addEventListener("click", e => {
    if (e.target === modalOverlay) modalOverlay.style.display = "none"
})

// ── Cargar datos ───────────────────────────────────────
const cargarCategorias = async () => {
    const res = await fetch("/data/categorias.json")
    categorias = await res.json()
    renderTabla()
}

cargarCategorias()