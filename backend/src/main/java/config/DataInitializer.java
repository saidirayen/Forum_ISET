package config;

import dao.AnnonceDao;
import dao.CommentaireDao;
import dao.MatriculeDao;
import dao.PublicationDao;
import dao.UserDao;
import entites.Admin;
import entites.Annonce;
import entites.Commentaire;
import entites.Matricule;
import entites.Prof;
import entites.Publication;
import entites.StatutCompte;
import entites.Student;
import entites.User;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserDao userDao;
    private final MatriculeDao matriculeDao;
    private final PublicationDao publicationDao;
    private final CommentaireDao commentaireDao;
    private final AnnonceDao annonceDao;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserDao userDao, MatriculeDao matriculeDao, PublicationDao publicationDao, CommentaireDao commentaireDao, AnnonceDao annonceDao, PasswordEncoder passwordEncoder) {
        this.userDao = userDao;
        this.matriculeDao = matriculeDao;
        this.publicationDao = publicationDao;
        this.commentaireDao = commentaireDao;
        this.annonceDao = annonceDao;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        creerMatricules();
        creerComptes();
        creerPublications();
        creerAnnonces();
    }

    private void creerMatricules() {
        creerMatricule("ISET26001", "rayensaidi@gmail.com");
        creerMatricule("ISET26002", "amine@gmail.com");
        creerMatricule("ISET26003", "ayoub@gmail.com");
        creerMatricule("ISET26004", "radhouen@gmail.com");
        creerMatricule("ISET26005", "sami@gmail.com");
        creerMatricule("ISET26006", "yasmine@gmail.com");
        creerMatricule("ISET26007", "nour@gmail.com");
        creerMatricule("ISET26008", "aziz@gmail.com");
        creerMatricule("ISET26009", "ines@gmail.com");
        creerMatricule("ISET26010", "oussama@gmail.com");
        creerMatricule("ISET26011", "sarra@gmail.com");
        creerMatricule("ISET26012", "wassim@gmail.com");
        creerMatricule("ISET26013", "eya@gmail.com");
        creerMatricule("ISET26014", "khalil@gmail.com");
        creerMatricule("ISET26015", "maryem@gmail.com");
        creerMatricule("ISET26016", "firas@gmail.com");
        creerMatricule("ISET26017", "rim@gmail.com");
        creerMatricule("ISET26018", "hedi@gmail.com");
        creerMatricule("ISET26019", "lina@gmail.com");
        creerMatricule("ISET26020", "anis@gmail.com");
    }

    private void creerMatricule(String numero, String email) {
        Matricule matricule = matriculeDao.findByNumero(numero).orElseGet(() -> {
            Matricule nouveau = new Matricule();
            nouveau.setNumero(numero);
            return nouveau;
        });
        matricule.setEmail(email);
        matriculeDao.save(matricule);
    }

    private void creerComptes() {
        LocalDateTime maintenant = LocalDateTime.now();
        creerAdmin("Admin", "admin@gmail.com", "Admin@123");
        creerEtudiant("Saidi", "Rayen", "rayensaidi@gmail.com", "ISET26001", StatutCompte.ACTIF, maintenant);
        creerEtudiant("Ben Ali", "Amine", "amine@gmail.com", "ISET26002", StatutCompte.ACTIF, maintenant);
        creerEtudiant("Bachoual", "Ayoub", "ayoub@gmail.com", "ISET26003", StatutCompte.BANNI, maintenant);
        creerEtudiant("Ksouri", "Radhouen", "radhouen@gmail.com", "ISET26004", StatutCompte.INACTIF, maintenant.minusDays(400));
        creerProf("Donia Hichri", "donia@gmail.com", maintenant);
        creerProf("Mohamed Trabelsi", "mohamed@gmail.com", maintenant);
    }

    private void creerAdmin(String fullName, String email, String password) {
        if (userDao.existsByEmail(email)) {
            return;
        }
        Admin admin = new Admin();
        admin.setFullName(fullName);
        admin.setEmail(email);
        admin.setPassword(passwordEncoder.encode(password));
        admin.setStatut(StatutCompte.ACTIF);
        admin.setDerniereConnexion(LocalDateTime.now());
        userDao.save(admin);
    }

    private void creerEtudiant(String nom, String prenom, String email, String numero, StatutCompte statut, LocalDateTime connexion) {
        if (userDao.existsByEmail(email)) {
            return;
        }
        Matricule matricule = matriculeDao.findByNumero(numero)
                .orElseThrow(() -> new IllegalStateException("Matricule de démonstration introuvable : " + numero));
        matricule.setUtilise(true);
        matriculeDao.save(matricule);

        Student student = new Student();
        student.setFullName(prenom + " " + nom);
        student.setEmail(email);
        student.setPassword(passwordEncoder.encode("Test@123"));
        student.setStatut(statut);
        student.setDerniereConnexion(connexion);
        student.setMatricule(matricule);
        userDao.save(student);
    }

    private void creerProf(String fullName, String email, LocalDateTime connexion) {
        if (userDao.existsByEmail(email)) {
            return;
        }
        Prof prof = new Prof();
        prof.setFullName(fullName);
        prof.setEmail(email);
        prof.setPassword(passwordEncoder.encode("Test@123"));
        prof.setStatut(StatutCompte.ACTIF);
        prof.setDerniereConnexion(connexion);
        userDao.save(prof);
    }

    private void creerPublications() {
        if (publicationDao.count() > 0) {
            return;
        }
        LocalDateTime base = LocalDateTime.now();
        Publication cours = creerPublication("Cours Spring Boot", "Introduction à Spring Boot : configuration, injection de dépendances et premiers contrôleurs REST.", "donia@gmail.com", base.minusDays(6));
        Publication examen = creerPublication("Annonce examen", "L'examen de SOA aura lieu prochainement. La date exacte sera publiée cette semaine.", "donia@gmail.com", base.minusDays(4));
        creerPublication("TP bases de données", "TP sur les jointures SQL et la modélisation relationnelle. Rendus attendus la semaine prochaine.", "mohamed@gmail.com", base.minusDays(5));
        creerPublication("Résumé sécurité", "Résumé du cours sur Spring Security : authentification par session, BCrypt et contrôle des rôles.", "rayensaidi@gmail.com", base.minusDays(3));
        creerPublication("Atelier Git", "Atelier pratique sur Git : branches, fusion et résolution de conflits.", "amine@gmail.com", base.minusDays(2));
        creerPublication("Projet SOA", "Présentation du projet SOA : architecture, API REST et livrables attendus.", "mohamed@gmail.com", base.minusDays(1));

        if (commentaireDao.count() > 0) {
            return;
        }
        if (cours != null) {
            creerCommentaire(cours, "rayensaidi@gmail.com", "Merci pour ce cours très clair.", cours.getDatePublication().plusHours(1));
            creerCommentaire(cours, "amine@gmail.com", "Le TP est disponible sur le forum ?", cours.getDatePublication().plusHours(2));
        }
        if (examen != null) {
            creerCommentaire(examen, "rayensaidi@gmail.com", "Merci pour l'information.", examen.getDatePublication().plusHours(2));
            creerCommentaire(examen, "amine@gmail.com", "Est-ce que l'examen sera sur papier ?", examen.getDatePublication().plusHours(3));
        }
    }

    private Publication creerPublication(String titre, String contenu, String email, LocalDateTime date) {
        User auteur = userDao.findByEmail(email).orElse(null);
        if (auteur == null) {
            return null;
        }
        Publication publication = new Publication();
        publication.setTitre(titre);
        publication.setContenu(contenu);
        publication.setDatePublication(date);
        publication.setAuteur(auteur);
        return publicationDao.save(publication);
    }

    private void creerCommentaire(Publication publication, String email, String contenu, LocalDateTime date) {
        User auteur = userDao.findByEmail(email).orElse(null);
        if (auteur == null) {
            return;
        }
        Commentaire commentaire = new Commentaire();
        commentaire.setContenu(contenu);
        commentaire.setDateCommentaire(date);
        commentaire.setAuteur(auteur);
        commentaire.setPublication(publication);
        commentaireDao.save(commentaire);
    }

    private void creerAnnonces() {
        if (annonceDao.count() > 0) {
            return;
        }
        LocalDateTime base = LocalDateTime.now();
        creerAnnonce("Planning des soutenances", "Les soutenances auront lieu du 20 au 25 mai. Consultez le tableau affiché au département.", "donia@gmail.com", base.minusDays(3));
        creerAnnonce("Rendu du projet SOA", "Le projet SOA doit être rendu avant le 15 mai. Merci de respecter le format demandé.", "mohamed@gmail.com", base.minusDays(2));
        creerAnnonce("Atelier Docker", "Un atelier Docker est prévu jeudi prochain en salle lab 2.", "donia@gmail.com", base.minusDays(1));
    }

    private void creerAnnonce(String titre, String contenu, String email, LocalDateTime date) {
        User auteur = userDao.findByEmail(email).orElse(null);
        if (auteur == null) {
            return;
        }
        Annonce annonce = new Annonce();
        annonce.setTitre(titre);
        annonce.setContenu(contenu);
        annonce.setDateCreation(date);
        annonce.setAuteur(auteur);
        annonceDao.save(annonce);
    }
}