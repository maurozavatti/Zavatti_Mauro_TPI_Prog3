package com.utn.model;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;
import java.time.LocalDateTime;

@Getter
@Setter
@ToString
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@MappedSuperclass  // No tiene tabla propia, sus campos se heredan a las tablas hijas
public abstract class Base {

    @Id //como clave primaria
    @GeneratedValue(strategy = GenerationType.IDENTITY)  // Auto-incremento en la BD
    private Long id;

    @Column(nullable = false)
    private boolean eliminado;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    public Base(Long id) {
        this.id = id;
        this.eliminado = false;
        this.createdAt = LocalDateTime.now();
    }
}