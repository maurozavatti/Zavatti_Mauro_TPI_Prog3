package com.utn.util;

import jakarta.persistence.EntityManagerFactory;
import jakarta.persistence.Persistence;

public class JPAUtil {

    // Se crea una sola vez cuando arranca la aplicación
    private static final EntityManagerFactory emf =
            Persistence.createEntityManagerFactory("miUnidad");

    // Metodo para obtener el factory desde cualquier repositorio
    public static EntityManagerFactory getEntityManagerFactory() {
        return emf;
    }

    // Metodo para cerrar el factory al terminar la aplicación
    public static void close() {
        if (emf != null && emf.isOpen()) {
            emf.close();
        }
    }
}