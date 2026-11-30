package dao;

import entites.Annonce;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AnnonceDao extends JpaRepository<Annonce, Integer> {

    List<Annonce> findAllByOrderByDateCreationDesc();
}
