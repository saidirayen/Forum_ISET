package service;

import dao.AnnonceDao;
import dao.UserDao;
import dto.AnnonceRequest;
import dto.AnnonceResponse;
import entites.Annonce;
import entites.User;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AnnonceService {

    private final AnnonceDao annonceDao;
    private final UserDao userDao;

    public AnnonceService(AnnonceDao annonceDao, UserDao userDao) {
        this.annonceDao = annonceDao;
        this.userDao = userDao;
    }

    @Transactional
    public AnnonceResponse creer(String email, AnnonceRequest request) {
        Annonce annonce = new Annonce();
        annonce.setTitre(request.titre().trim());
        annonce.setContenu(request.contenu().trim());
        annonce.setDateCreation(LocalDateTime.now());
        annonce.setAuteur(trouverUtilisateur(email));
        return toResponse(annonceDao.save(annonce));
    }

    public List<AnnonceResponse> lister() {
        return annonceDao.findAllByOrderByDateCreationDesc().stream()
                .map(this::toResponse)
                .toList();
    }

    public AnnonceResponse trouver(Integer id) {
        return toResponse(trouverAnnonce(id));
    }

    @Transactional
    public AnnonceResponse modifier(Integer id, String email, AnnonceRequest request) {
        Annonce annonce = trouverAnnonce(id);
        verifierAuteur(annonce, email);

        annonce.setTitre(request.titre().trim());
        annonce.setContenu(request.contenu().trim());
        return toResponse(annonceDao.save(annonce));
    }

    @Transactional
    public void supprimer(Integer id, String email) {
        Annonce annonce = trouverAnnonce(id);
        User utilisateur = trouverUtilisateur(email);
        boolean admin = "ADMIN".equals(utilisateur.getRole());
        if (!admin) {
            verifierAuteur(annonce, email);
        }
        annonceDao.delete(annonce);
    }

    private Annonce trouverAnnonce(Integer id) {
        return annonceDao.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Annonce introuvable"));
    }

    private User trouverUtilisateur(String email) {
        return userDao.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
    }

    private void verifierAuteur(Annonce annonce, String email) {
        if (!annonce.getAuteur().getEmail().equals(email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Action réservée à l'auteur");
        }
    }

    private AnnonceResponse toResponse(Annonce annonce) {
        return new AnnonceResponse(annonce.getId(), annonce.getTitre(), annonce.getContenu(), annonce.getDateCreation(), annonce.getAuteur().getId(), annonce.getAuteur().getFullName(), annonce.getAuteur().getRole());
    }
}
