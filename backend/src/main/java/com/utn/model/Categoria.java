package com.utn.model;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@ToString(callSuper = true)
@EqualsAndHashCode(onlyExplicitlyIncluded = true, callSuper = false)
@Entity                      // Le dice a JPA que esta clase es una tabla en la BD
@Table(name = "categorias")  // Nombre de la tabla en la BD
public class Categoria extends Base {

    @EqualsAndHashCode.Include
    @Column(nullable = false, unique = true)  // No puede ser null ni repetirse
    private String nombre;

    private String descripcion;
}

//@ToString(callSuper = true)
// Incluye los campos de Base (id, eliminado, createdAt)
// en el toString() → igual que super.toString() manual

//@EqualsAndHashCode(onlyExplicitlyIncluded = true, callSuper = false)
// onlyExplicitlyIncluded = true → solo usa los campos marcados con
//                                 @EqualsAndHashCode.Include
// callSuper = false → no incluye campos de Base en equals/hashCode

//@EqualsAndHashCode.Include
// Marca "nombre" como el campo para comparar
// Dos categorías son iguales si tienen el mismo nombre