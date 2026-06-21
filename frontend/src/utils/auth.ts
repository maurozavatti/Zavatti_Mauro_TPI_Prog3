import type { Rol } from "../types/Rol";
import { getUser, removeUser } from "./localStorage";
import { navigate } from "./navigate";

// Verifica sesión y rol. Si no hay sesión → redirige a login.
// Si hay sesión pero el rol no coincide → redirige a redireccionRolIncorrecto.
export const checkAuthUser = (
  redireccionSinSesion: string,
  redireccionRolIncorrecto: string,
  rol: Rol
) => {
  const user = getUser();

  if (!user) {
    navigate(redireccionSinSesion);
    return;
  }

  if (user.rol !== rol) {
    navigate(redireccionRolIncorrecto);
    return;
  }
};

export const logout = () => {
  removeUser();
  navigate("/src/pages/auth/login/login.html");
};