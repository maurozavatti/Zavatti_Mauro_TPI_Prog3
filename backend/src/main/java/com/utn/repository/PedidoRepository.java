package com.utn.repository;

import com.utn.model.Pedido;
import com.utn.model.enums.Estado;
import com.utn.util.JPAUtil;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityManagerFactory;

import java.util.List;

public class PedidoRepository extends BaseRepository<Pedido> {

    private final EntityManagerFactory emf;

    public PedidoRepository() {
        super(Pedido.class);
        this.emf = JPAUtil.getEntityManagerFactory();
    }

    // Consulta JPQL: retorna todos los pedidos activos de un usuario dado su ID.
    // Navega directamente desde Pedido usando la referencia p.usuario.id
    // Filtra por eliminado = false para excluir pedidos dados de baja logica.
    public List<Pedido> buscarPorUsuario(Long idUsuario) {
        EntityManager em = emf.createEntityManager();
        try {
            String jpql = "SELECT p FROM Pedido p " +
                        "WHERE p.usuario.id = :uid AND p.eliminado = false";
            return em.createQuery(jpql, Pedido.class)
                    .setParameter("uid", idUsuario)
                    .getResultList();
        } catch (Exception e) {
            return List.of();
        } finally {
            em.close();
        }
    }

    // Consulta JPQL: retorna todos los pedidos activos con un estado especifico.
    // Util para filtrar PENDIENTE, CONFIRMADO, TERMINADO o CANCELADO.
    // Filtra por eliminado = false para excluir pedidos dados de baja logica.
    public List<Pedido> buscarPorEstado(Estado estado) {
        EntityManager em = emf.createEntityManager();
        try {
            String jpql = "SELECT p FROM Pedido p " +
                        "WHERE p.estado = :estado AND p.eliminado = false";
            return em.createQuery(jpql, Pedido.class)
                    .setParameter("estado", estado)
                    .getResultList();
        } catch (Exception e) {
            return List.of();
        } finally {
            em.close();
        }
    }
}