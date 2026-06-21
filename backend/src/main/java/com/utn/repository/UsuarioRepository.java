package com.utn.repository;

import com.utn.model.Usuario;
import com.utn.util.JPAUtil;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityManagerFactory;

import java.util.List;
import java.util.Optional;

public class UsuarioRepository extends BaseRepository<Usuario> {

    private final EntityManagerFactory emf;

    public UsuarioRepository() {
        super(Usuario.class);
        this.emf = JPAUtil.getEntityManagerFactory();
    }

    // Consulta JPQL: busca un usuario activo por su direccion de correo electronico.
    // Usa parametro nombrado :mail para evitar inyeccion SQL.
    // Retorna Optional para manejar el caso en que el mail no este registrado.
    public Optional<Usuario> buscarPorMail(String mail) {
        EntityManager em = emf.createEntityManager();
        try {
            String jpql = "SELECT u FROM Usuario u WHERE u.mail = :mail AND u.eliminado = false";
            List<Usuario> resultado = em.createQuery(jpql, Usuario.class)
                    .setParameter("mail", mail)
                    .getResultList();
            return resultado.isEmpty() ? Optional.empty() : Optional.of(resultado.get(0));
        } catch (Exception e) {
            return Optional.empty();
        } finally {
            em.close();
        }
    }
}