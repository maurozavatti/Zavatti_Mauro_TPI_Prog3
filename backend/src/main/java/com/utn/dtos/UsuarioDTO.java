package com.utn.dtos;

import java.util.Set;
import com.utn.model.Pedido;

public record UsuarioDTO(
        Long id,
        String nombre,
        String apellido,
        String mail,
        String celular,
        Set<Pedido> pedidos
) {
    // Record genera automáticamente:
    // Constructor
    // Getters (id(), nombre(), mail()...)
    // toString()
    // equals()
    // hashCode()
}

//private String contraseña; → OCULTO
//private Rol rol;           → OCULTO