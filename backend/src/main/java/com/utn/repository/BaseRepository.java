package com.utn.repository;

import com.utn.util.JPAUtil;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityManagerFactory;

import java.util.List;
import java.util.Optional;

public abstract class BaseRepository<T> {

    private final Class<T> clazz;
    private final EntityManagerFactory emf;

    // El constructor recibe la clase de la entidad (Categoria.class, Producto.class, etc.)
    public BaseRepository(Class<T> clazz) {
        this.clazz = clazz;
        this.emf = JPAUtil.getEntityManagerFactory();
    }

    // GUARDAR o ACTUALIZAR una entidad
    public T guardar(T entity) {
        EntityManager em = emf.createEntityManager();
        try {
            em.getTransaction().begin();
            T resultado = em.merge(entity);
            em.getTransaction().commit();
            return resultado;
        } catch (Exception e) {
            em.getTransaction().rollback();
            throw e;
        } finally {
            em.close();
        }
    }

    // BUSCAR por ID → devuelve Optional para manejar el caso de que no exista
    public Optional<T> buscarPorId(Long id) {
        EntityManager em = emf.createEntityManager();
        try {
            T entity = em.find(clazz, id);
            return Optional.ofNullable(entity);
        } catch (Exception e) {
            return Optional.empty();
        } finally {
            em.close();
        }
    }

    // LISTAR solo los activos (eliminado = false)
    public List<T> listarActivos() {
        EntityManager em = emf.createEntityManager();
        try {
            String jpql = "SELECT e FROM " + clazz.getSimpleName() + " e WHERE e.eliminado = false";
            return em.createQuery(jpql, clazz).getResultList();
        } catch (Exception e) {
            return List.of();  // devuelve lista vacía si algo falla
        } finally {
            em.close();
        }
    }

    // BAJA LÓGICA → pone eliminado = true, no borra de la BD
    public boolean eliminarLogico(Long id) {
        EntityManager em = emf.createEntityManager();
        try {
            em.getTransaction().begin();
            T entity = em.find(clazz, id);
            if (entity == null) {
                em.getTransaction().rollback();
                return false;
            }
            // Usamos reflexión para setear eliminado = true
            entity.getClass().getMethod("setEliminado", boolean.class).invoke(entity, true);
            em.merge(entity);
            em.getTransaction().commit();
            return true;
        } catch (Exception e) {
            em.getTransaction().rollback();
            return false;
        } finally {
            em.close();
        }
    }
}