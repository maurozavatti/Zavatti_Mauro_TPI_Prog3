import type { IUser } from "../../../types/IUser"
import type { Rol } from "../../../types/Rol"
import { saveUser } from "../../../utils/localStorage"
import { navigate } from "../../../utils/navigate"

const form = document.getElementById("form") as HTMLFormElement
const inputEmail = document.getElementById("email") as HTMLInputElement
const inputPassword = document.getElementById("password") as HTMLInputElement
const mensajeError = document.getElementById("mensaje-error") as HTMLElement

form.addEventListener("submit", async (e: SubmitEvent) => {
    e.preventDefault()

    const mailIngresado = inputEmail.value.trim()
    const passwordIngresada = inputPassword.value.trim()

    if (!mailIngresado || !passwordIngresada) {
        mensajeError.textContent = "Completá todos los campos"
        mensajeError.style.display = "block"
        return
    }

    try {
        // Fetch al JSON local — en la siguiente iteración se reemplaza por fetch('/api/auth/login')
        const response = await fetch("/data/usuarios.json")
        const usuarios = await response.json()

        const usuarioEncontrado = usuarios.find(
            (u: any) => u.mail === mailIngresado && u.password === passwordIngresada
        )

        if (!usuarioEncontrado) {
            mensajeError.textContent = "Email o contraseña incorrectos"
            mensajeError.style.display = "block"
            return
        }

        // Guardar en localStorage sin el password
        const userSesion: IUser = {
            id: usuarioEncontrado.id,
            nombre: usuarioEncontrado.nombre,
            apellido: usuarioEncontrado.apellido,
            mail: usuarioEncontrado.mail,
            celular: usuarioEncontrado.celular,
            rol: usuarioEncontrado.rol as Rol
        }

        saveUser(userSesion)

        if (usuarioEncontrado.rol === "ADMIN") {
            navigate("/src/pages/admin/home/home.html")
        } else {
            navigate("/src/pages/store/home/home.html")
        }

    } catch (error) {
        mensajeError.textContent = "Error al conectar. Intentá de nuevo."
        mensajeError.style.display = "block"
    }
})