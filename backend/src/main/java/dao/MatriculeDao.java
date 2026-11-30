package dao;

import entites.Matricule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MatriculeDao extends JpaRepository<Matricule, Integer> {

    Optional<Matricule> findByNumero(String numero);

    Optional<Matricule> findByEmail(String email);

    boolean existsByNumero(String numero);

    boolean existsByEmail(String email);

    List<Matricule> findAllByOrderByNumeroAsc();
}