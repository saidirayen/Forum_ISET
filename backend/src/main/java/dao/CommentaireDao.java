package dao;

import entites.Commentaire;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CommentaireDao extends JpaRepository<Commentaire, Integer> {

    List<Commentaire> findByPublicationIdOrderByDateCommentaireAsc(Integer publicationId);

    long countByPublicationId(Integer publicationId);

    void deleteByAuteurId(Integer auteurId);
}
