package service;

import dao.CommentaireDao;
import dao.PublicationDao;
import dao.UserDao;
import dto.CommentaireRequest;
import dto.CommentaireResponse;
import dto.PublicationRequest;
import dto.PublicationResponse;
import entites.Commentaire;
import entites.Publication;
import entites.User;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class PublicationService {

    private final PublicationDao publicationDao;
    private final CommentaireDao commentaireDao;
    private final UserDao userDao;

    public PublicationService(PublicationDao publicationDao, CommentaireDao commentaireDao, UserDao userDao) {
        this.publicationDao = publicationDao;
        this.commentaireDao = commentaireDao;
        this.userDao = userDao;
    }

    @Transactional
    public PublicationResponse creer(String email, PublicationRequest request) {
        Publication publication = new Publication();
        publication.setTitre(request.titre().trim());
        publication.setContenu(request.contenu().trim());
        publication.setDatePublication(LocalDateTime.now());
        publication.setAuteur(trouverUtilisateur(email));
        return toResponse(publicationDao.save(publication));
    }

    public List<PublicationResponse> lister() {
        return publicationDao.findAllByOrderByDatePublicationDesc().stream()
                .map(this::toResponse)
                .toList();
    }

    public List<PublicationResponse> listerMesPublications(String email) {
        User auteur = trouverUtilisateur(email);
        return publicationDao.findAllByAuteurIdOrderByDatePublicationDesc(auteur.getId()).stream()
                .map(this::toResponse)
                .toList();
    }

    public PublicationResponse trouver(Integer id) {
        return toResponse(trouverPublication(id));
    }

    @Transactional
    public PublicationResponse modifier(Integer id, String email, PublicationRequest request) {
        Publication publication = trouverPublication(id);
        verifierAuteur(publication.getAuteur(), email, null);

        publication.setTitre(request.titre().trim());
        publication.setContenu(request.contenu().trim());
        return toResponse(publicationDao.save(publication));
    }

    @Transactional
    public void supprimer(Integer id, String email) {
        Publication publication = trouverPublication(id);
        verifierAuteur(publication.getAuteur(), email, trouverUtilisateur(email));
        publicationDao.delete(publication);
    }

    @Transactional
    public CommentaireResponse ajouterCommentaire(Integer publicationId, String email, CommentaireRequest request) {
        Commentaire commentaire = new Commentaire();
        commentaire.setContenu(request.contenu().trim());
        commentaire.setDateCommentaire(LocalDateTime.now());
        commentaire.setAuteur(trouverUtilisateur(email));
        commentaire.setPublication(trouverPublication(publicationId));
        return toCommentaireResponse(commentaireDao.save(commentaire));
    }

    public List<CommentaireResponse> listerCommentaires(Integer publicationId) {
        trouverPublication(publicationId);
        return commentaireDao.findByPublicationIdOrderByDateCommentaireAsc(publicationId).stream()
                .map(this::toCommentaireResponse)
                .toList();
    }

    @Transactional
    public void supprimerCommentaire(Integer id, String email) {
        Commentaire commentaire = commentaireDao.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Commentaire introuvable"));
        verifierAuteur(commentaire.getAuteur(), email, trouverUtilisateur(email));
        commentaireDao.delete(commentaire);
    }

    private Publication trouverPublication(Integer id) {
        return publicationDao.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Publication introuvable"));
    }

    private User trouverUtilisateur(String email) {
        return userDao.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
    }

    private void verifierAuteur(User auteur, String email, User utilisateur) {
        boolean proprietaire = auteur.getEmail().equals(email);
        boolean admin = utilisateur != null && "ADMIN".equals(utilisateur.getRole());
        if (!proprietaire && !admin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Action réservée à l'auteur");
        }
    }

    private PublicationResponse toResponse(Publication publication) {
        return new PublicationResponse(publication.getId(),
                publication.getTitre(),
                publication.getContenu(),
                publication.getDatePublication(),
                publication.getAuteur().getId(),
                publication.getAuteur().getFullName(),
                publication.getAuteur().getRole(),
                commentaireDao.countByPublicationId(publication.getId())
        );
    }

    private CommentaireResponse toCommentaireResponse(Commentaire commentaire) {
        return new CommentaireResponse(commentaire.getId(), commentaire.getContenu(), commentaire.getDateCommentaire(), commentaire.getAuteur().getId(), commentaire.getAuteur().getFullName(), commentaire.getAuteur().getRole(), commentaire.getPublication().getId());
    }
}
