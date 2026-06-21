package com.utn.model;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;
import com.utn.model.enums.Rol;

import java.util.HashSet;
import java.util.Set;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@ToString(callSuper = true, exclude = "contrasenia") //Lombok NO incluye "contraseña" en el toString(), La contraseña nunca aparece en consola ni en logs
@EqualsAndHashCode(onlyExplicitlyIncluded = true, callSuper = false)
@Entity
@Table(name = "usuarios")

public class Usuario extends Base {

    @EqualsAndHashCode.Include
    @Column(nullable = false, unique = true)
    private String mail; //comprara con mail

    private String nombre;
    private String apellido;
    private String celular;
    private String contrasenia;

    @Enumerated(EnumType.STRING)  // Guarda "ADMIN"/"USUARIO" en vez de 0/1
    private Rol rol;

    // Un usuario tiene MUCHOS pedidos
    @OneToMany(cascade = {CascadeType.PERSIST, CascadeType.MERGE, CascadeType.REMOVE}, fetch = FetchType.EAGER)
    @JoinColumn(name = "usuario_id")  // FK en la tabla pedidos

    @Builder.Default
    private Set<Pedido> pedidos = new HashSet<>();

    // Método para agregar pedido
    public void addPedido(Pedido pedido) {
        pedidos.add(pedido);
    }
}
