package service;

import dao.AnnonceDao;
import dao.CommentaireDao;
import dao.PublicationDao;
import dao.UserDao;
import dto.StatistiquesResponse;
import entites.Commentaire;
import entites.Publication;
import entites.StatutCompte;
import entites.User;
import org.springframework.stereotype.Service;

import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class StatistiquesService {

    private static final int NB_MOIS = 6;

    private final UserDao userDao;
    private final PublicationDao publicationDao;
    private final CommentaireDao commentaireDao;
    private final AnnonceDao annonceDao;

    public StatistiquesService(UserDao userDao, PublicationDao publicationDao, CommentaireDao commentaireDao, AnnonceDao annonceDao) {
        this.userDao = userDao;
        this.publicationDao = publicationDao;
        this.commentaireDao = commentaireDao;
        this.annonceDao = annonceDao;
    }

    public StatistiquesResponse calculer() {
        List<User> utilisateurs = userDao.findAll();
        long etudiants = utilisateurs.stream().filter(u -> "STUDENT".equals(u.getRole())).count();
        long professeurs = utilisateurs.stream().filter(u -> "PROF".equals(u.getRole())).count();
        long comptesActifs = utilisateurs.stream()
                .filter(u -> u.getStatut() == StatutCompte.ACTIF).count();
        long comptesEnAttente = utilisateurs.stream()
                .filter(u -> u.getStatut() == StatutCompte.EN_ATTENTE).count();

        List<Publication> publications = publicationDao.findAll();
        List<Commentaire> commentaires = commentaireDao.findAll();

        Map<YearMonth, Long> publicationsParMois = publications.stream().collect(Collectors.groupingBy(p -> YearMonth.from(p.getDatePublication()), Collectors.counting()));
        Map<YearMonth, Long> commentairesParMois = commentaires.stream().collect(Collectors.groupingBy(c -> YearMonth.from(c.getDateCommentaire()), Collectors.counting()));

        return new StatistiquesResponse(etudiants + professeurs, etudiants, professeurs, comptesActifs, comptesEnAttente, publications.size(), commentaires.size(), annonceDao.count(), serieMensuelle(publicationsParMois), serieMensuelle(commentairesParMois));
    }

    private List<StatistiquesResponse.ParMois> serieMensuelle(Map<YearMonth, Long> valeurs) {
        YearMonth fin = YearMonth.now();
        List<StatistiquesResponse.ParMois> serie = new ArrayList<>();
        for (int decalage = NB_MOIS - 1; decalage >= 0; decalage--) {
            YearMonth mois = fin.minusMonths(decalage);
            serie.add(new StatistiquesResponse.ParMois(mois.toString(), valeurs.getOrDefault(mois, 0L)));
        }
        return serie;
    }
}
