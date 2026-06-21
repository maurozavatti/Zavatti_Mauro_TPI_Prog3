import type { IUser } from "../../../types/IUser"
import { saveUser } from "../../../utils/localStorage"
import { navigate } from "../../../utils/navigate"

const form = document.getElementById("formRegistro") as HTMLFormElement
const inputNombre = document.getElementById("nombre") as HTMLInputElement
const inputEmail = document.getElementById("email") as HTMLInputElement
const inputPassword = document.getElementById("password") as HTMLInputElement
const mensajeError = document.getElementById("mensaje-error") as HTMLElement

form.addEventListener("submit", async (e: SubmitEvent) => {
    e.preventDefault()

    const nombre = inputNombre.value.trim()
    const mail = inputEmail.value.trim()
    const password = inputPassword.value.trim()

    // Validaciones
    if (!nombre || !mail || !password) {
        mensajeError.textContent = "Completá todos los campos"
        mensajeError.style.display = "block"
        return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(mail)) {
        mensajeError.textContent = "El email no tiene un formato válido"
        mensajeError.style.display = "block"
        return
    }

    if (password.length < 6) {
        mensajeError.textContent = "La contraseña debe tener al menos 6 caracteres"
        mensajeError.style.display = "block"
        return
    }

    try {
        // Verificar que el mail no esté ya en usuarios.json
        const response = await fetch("/data/usuarios.json")
        const usuarios = await response.json()

        const yaExiste = usuarios.find((u: any) => u.mail === mail)
        if (yaExiste) {
            mensajeError.textContent = "Ese email ya está registrado"
            mensajeError.style.display = "block"
            return
        }

        // Auto-login: guardar el nuevo usuario en sesión
        const nuevoUsuario: IUser = {
            id: Date.now(),
            nombre: nombre,
            apellido: "",
            mail: mail,
            rol: "USUARIO"
        }

        saveUser(nuevoUsuario)
        navigate("/src/pages/store/home/home.html")

    } catch (error) {
        mensajeError.textContent = "Error al conectar. Intentá de nuevo."
        mensajeError.style.display = "block"
    }
})