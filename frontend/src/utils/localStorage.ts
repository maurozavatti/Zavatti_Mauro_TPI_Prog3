import type { IUser } from "../types/IUser";
import type { CartItem } from "../types/product";
import type { Pedido } from "../types/pedidos";

// ── Usuario ──────────────────────────────────────────
export const saveUser = (user: IUser) => {
  localStorage.setItem("userData", JSON.stringify(user));
};

export const getUser = (): IUser | null => {
  const raw = localStorage.getItem("userData");
  return raw ? JSON.parse(raw) : null;
};

export const removeUser = () => {
  localStorage.removeItem("userData");
};

// ── Carrito ───────────────────────────────────────────
export const getCarrito = (): CartItem[] => {
  const raw = localStorage.getItem("carrito");
  return raw ? JSON.parse(raw) : [];
};

export const saveCarrito = (carrito: CartItem[]) => {
  localStorage.setItem("carrito", JSON.stringify(carrito));
};

export const clearCarrito = () => {
  localStorage.removeItem("carrito");
};

// ── Pedidos ───────────────────────────────────────────
export const getPedidosLS = (): Pedido[] => {
  const raw = localStorage.getItem("pedidos");
  return raw ? JSON.parse(raw) : [];
};

export const savePedidosLS = (pedidos: Pedido[]) => {
  localStorage.setItem("pedidos", JSON.stringify(pedidos));
};