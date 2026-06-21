import type { Product } from "../../../types/product"
import type { ICategoria } from "../../../types/categoria"
import { getUser } from "../../../utils/localStorage"
import { logout } from "../../../utils/auth"
import { navigate } from "../../../utils/navigate"
import { getCarrito } from "../../../utils/localStorage"

// Guard: debe estar logueado
const user = getUser()
if (!user) navigate("/src/pages/auth/login/login.html")

// Referencias DOM
const contenedor      = document.getElementById("contenedor-productos")
const listaCategorias = document.getElementById("lista-categorias")
const inputBusqueda   = document.getElementById("inputBusqueda") as HTMLInputElement
const selectOrden     = document.getElementById("selectOrden") as HTMLSelectElement
const mensajeVacio    = document.getElementById("mensaje-vacio")
const tituloSeccion   = document.getElementById("titulo-seccion")
const logoutButton    = document.getElementById("logoutButton") as HTMLButtonElement
const spanCarrito     = document.getElementById("carrito-count")
const spanNombre      = document.getElementById("usuario-nombre")
const linkAdmin       = document.getElementById("link-admin") as HTMLAnchorElement | null

// Mostrar nombre y link admin solo si es ADMIN
if (spanNombre && user) spanNombre.textContent = user.nombre
if (linkAdmin) {
    linkAdmin.style.display = user?.rol === "ADMIN" ? "inline" : "none"
}

logoutButton?.addEventListener("click", () => logout())

// Badge carrito
const actualizarBadgeCarrito = () => {
    const carrito = getCarrito()
    const total = carrito.reduce((sum, item) => sum + item.cantidad, 0)
    if (spanCarrito) spanCarrito.textContent = total.toString()
}

// Estado de filtros
let todosLosProductos: Product[] = []
let categoriaActiva: number | null = null
let busquedaActiva = ""
let ordenActivo = ""

// Aplica filtros y renderiza
const filtrarYMostrar = () => {
    let resultado = todosLosProductos

    if (busquedaActiva.trim() !== "") {
        resultado = resultado.filter(p =>
            p.nombre.toLowerCase().includes(busquedaActiva.toLowerCase())
        )
    }

    if (categoriaActiva !== null) {
        resultado = resultado.filter(p => p.categoriaId === categoriaActiva)
    }

    if (ordenActivo === "nombre-az") {
        resultado = [...resultado].sort((a, b) => a.nombre.localeCompare(b.nombre))
    } else if (ordenActivo === "nombre-za") {
        resultado = [...resultado].sort((a, b) => b.nombre.localeCompare(a.nombre))
    } else if (ordenActivo === "precio-asc") {
        resultado = [...resultado].sort((a, b) => a.precio - b.precio)
    } else if (ordenActivo === "precio-desc") {
        resultado = [...resultado].sort((a, b) => b.precio - a.precio)
    }

    renderProductos(resultado)
}

// Renderiza tarjetas
const renderProductos = (lista: Product[]) => {
    if (!contenedor) return
    contenedor.innerHTML = ""

    if (lista.length === 0) {
        if (mensajeVacio) mensajeVacio.style.display = "block"
        return
    }
    if (mensajeVacio) mensajeVacio.style.display = "none"

    lista.forEach((producto: Product) => {
        const article = document.createElement("article")
        article.classList.add("producto-card")
        article.innerHTML = `
            <img src="${producto.imagen}" alt="${producto.nombre}">
            <div class="producto-info">
                <span class="badge-disponible">Disponible</span>
                <h3>${producto.nombre}</h3>
                <p>${producto.descripcion}</p>
                <p class="precio">$${producto.precio.toLocaleString()}</p>
                <button class="btn-detalle" data-id="${producto.id}">Ver detalle</button>
            </div>
        `
        contenedor.appendChild(article)
    })

    document.querySelectorAll<HTMLButtonElement>(".btn-detalle").forEach(btn => {
        btn.addEventListener("click", () => {
            navigate(`/src/pages/store/productDetail/productDetail.html?id=${btn.dataset.id}`)
        })
    })
}

// Carga categorías desde el JSON
const cargarCategorias = async () => {
    if (!listaCategorias) return

    // En la siguiente iteración se reemplaza por fetch('/api/categorias')
    const res = await fetch("/data/categorias.json")
    const categorias: ICategoria[] = await res.json()
    const activas = categorias.filter(c => !c.eliminado)

    const liTodas = document.createElement("li")
    liTodas.innerHTML = `<a href="#" class="cat-link activo" data-id="">Todas las categorias</a>`
    listaCategorias.appendChild(liTodas)

    activas.forEach(cat => {
        const li = document.createElement("li")
        li.innerHTML = `<a href="#" class="cat-link" data-id="${cat.id}">${cat.nombre}</a>`
        listaCategorias.appendChild(li)
    })

    listaCategorias.addEventListener("click", (e: MouseEvent) => {
        const target = e.target as HTMLAnchorElement
        if (!target.classList.contains("cat-link")) return
        e.preventDefault()

        document.querySelectorAll(".cat-link").forEach(a => a.classList.remove("activo"))
        target.classList.add("activo")

        const idStr = target.dataset.id
        categoriaActiva = idStr ? parseInt(idStr) : null

        if (categoriaActiva === null) {
            tituloSeccion!.textContent = "Todos los Productos"
        } else {
            tituloSeccion!.textContent = target.textContent || ""
        }

        filtrarYMostrar()
    })
}

// Carga productos desde el JSON
const cargarProductos = async () => {
    // En la siguiente iteración se reemplaza por fetch('/api/productos')
    const res = await fetch("/data/productos.json")
    const productos: Product[] = await res.json()

    // Solo disponibles y no eliminados
    todosLosProductos = productos.filter(p => p.disponible && !p.eliminado)
    if (tituloSeccion) tituloSeccion.textContent = "Todos los Productos"
    filtrarYMostrar()
}

// Eventos
inputBusqueda?.addEventListener("input", () => {
    busquedaActiva = inputBusqueda.value
    if (tituloSeccion && busquedaActiva.trim() !== "") {
        tituloSeccion.textContent = `Resultados para: "${busquedaActiva}"`
    } else if (categoriaActiva === null) {
        tituloSeccion!.textContent = "Todos los Productos"
    }
    filtrarYMostrar()
})

selectOrden?.addEventListener("change", () => {
    ordenActivo = selectOrden.value
    filtrarYMostrar()
})

// Inicializar
cargarCategorias()
cargarProductos()
actualizarBadgeCarrito()