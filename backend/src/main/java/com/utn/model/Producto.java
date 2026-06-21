package com.utn.model;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@ToString(callSuper = true)   // Incluye los campos de Base también // le dice a Lombok "incluí también los campos del padre"
@EqualsAndHashCode(onlyExplicitlyIncluded = true, callSuper = false)
//
//onlyExplicitlyIncluded = true
//"Solo usá los campos que yo marque con @EqualsAndHashCode.Include"
// callSuper = false
// "No incluyas el id de Base en equals/hashCode"
// Si fuera true:
//equals() compararía: id + nombre ← dos productos con mismo nombre pero distinto id serían DISTINTOS
// Con false:
//equals() compara solo: nombre

@Entity
@Table(name = "productos")


public class Producto extends Base {

    @EqualsAndHashCode.Include
    @Column(nullable = false)
    private String nombre; // ← SOLO este se usa para comparar

    //el resto se ignora en equals/hashCode
    private Double precio;
    private String descripcion;
    private int stock;
    private String imagen;
    private Boolean disponible;

    // Muchos productos pertenecen a UNA categoría
    // EAGER: cuando se carga un Producto, su Categoría se carga automáticamente
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "categoria_id")  // FK en la tabla productos
    private Categoria categoria;

}