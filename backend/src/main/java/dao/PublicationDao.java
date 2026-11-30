package dao;

import entites.Publication;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PublicationDao extends JpaRepository<Publication, Integer> {

    List<Publication> findAllByOrderByDatePublicationDesc();

    List<Publication> findAllByAuteurIdOrderByDatePublicationDesc(Integer auteurId);

    void deleteByAuteurId(Integer auteurId);
}
