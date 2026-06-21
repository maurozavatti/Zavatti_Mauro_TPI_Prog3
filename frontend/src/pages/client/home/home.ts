import { checkAuhtUser, logout } from "../../../utils/auth"
import { PRODUCTS, getCategories } from "../../../data/data"
import type { Product } from "../../../types/product"

// --- Guard y logout ---
const buttonLogout = document.getElementById("logoutButton") as HTMLButtonElement
buttonLogout?.addEventListener("click", () => {
    logout()
})

// --- Cargar categorías ---
const cargarCategorias = () => {
    const lista = document.getElementById("lista-categorias")
    const categorias = getCategories()
    categorias.forEach(cat => {
        const li = document.createElement("li")
        li.innerHTML = `<a href="#">${cat.nombre}</a>`
        lista?.appendChild(li)
    })
}

// --- Cargar productos ---
const cargarProductos = () => {
    const contenedor = document.getElementById("contenedor-productos")
    PRODUCTS.forEach((producto: Product) => {
        const article = document.createElement("article")
        article.classList.add("producto-card")
        article.innerHTML = `
            <img src="${producto.imagen}" alt="${producto.nombre}">
            <h3>${producto.nombre}</h3>
            <p>${producto.descripcion}</p>
            <p class="precio">$${producto.precio}</p>
            <button onclick="alert('Agregaste: ${producto.nombre}')">
                🛒 Agregar
            </button>
        `
        contenedor?.appendChild(article)
    })
}

// --- Iniciar página ---
const initPage = () => {
    checkAuhtUser(
        "/src/pages/auth/login/login.html",
        "/src/pages/admin/home/home.html",
        "client"
    )
    cargarCategorias()
    cargarProductos()
}

initPage()
