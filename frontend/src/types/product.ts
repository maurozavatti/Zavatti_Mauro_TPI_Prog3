// Producto tal como viene del JSON / API
export interface Product {
    id: number
    nombre: string
    descripcion: string
    precio: number
    stock: number
    imagen: string
    disponible: boolean
    eliminado: boolean
    categoriaId: number
}

// Item dentro del carrito (localStorage)
export interface CartItem {
    id: number
    nombre: string
    precio: number
    cantidad: number
    imagen: string
    stock: number   // para validar al modificar cantidad
}