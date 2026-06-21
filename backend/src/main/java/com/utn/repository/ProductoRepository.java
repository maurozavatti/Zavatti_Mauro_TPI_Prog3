package com.utn.repository;

import com.utn.model.Producto;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityManagerFactory;
import com.utn.util.JPAUtil;

import java.util.List;

public class ProductoRepository extends BaseRepository<Producto> {

    private final EntityManagerFactory emf;

    public ProductoRepository() {
        super(Producto.class);
        this.emf = JPAUtil.getEntityManagerFactory();
    }

    // Consulta JPQL que retorna todos los productos activos de una categoria especifica.
    // Filtra por categoria.id usando el parametro nombrado :categoriaId
    // y por eliminado = false para excluir productos dados de baja logica.
    // Usa TypedQuery<Producto> para evitar casteos manuales
    public List<Producto> buscarPorCategoria(Long categoriaId) {
        EntityManager em = emf.createEntityManager();
        try {
            String jpql = "SELECT p FROM Producto p " +
                    "WHERE p.categoria.id = :categoriaId " +  //← filtra por categoría
                    "AND p.eliminado = false";                //← solo los activos

            return em.createQuery(jpql, Producto.class)
                    .setParameter("categoriaId", categoriaId)
                    .getResultList();
        } catch (Exception e) {
            return List.of();
        } finally {
            em.close();
        }
    }
}
