package service;

import dao.CommentaireDao;
import dao.MatriculeDao;
import dao.PublicationDao;
import dao.UserDao;
import dto.ChangePasswordRequest;
import dto.CreateProfRequest;
import dto.ProfileRequest;
import dto.RegisterRequest;
import dto.UserResponse;
import entites.Admin;
import entites.Matricule;
import entites.Prof;
import entites.StatutCompte;
import entites.Student;
import entites.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
public class UserService {

    private final UserDao userDao;
    private final MatriculeDao matriculeDao;
    private final PublicationDao publicationDao;
    private final CommentaireDao commentaireDao;
    private final PasswordEncoder passwordEncoder;
    private final long inactiviteJours;

    public UserService(UserDao userDao, MatriculeDao matriculeDao, PublicationDao publicationDao, CommentaireDao commentaireDao, PasswordEncoder passwordEncoder, @Value("${forum.inactivite-jours:180}") long inactiviteJours) {
        this.userDao = userDao;
        this.matriculeDao = matriculeDao;
        this.publicationDao = publicationDao;
        this.commentaireDao = commentaireDao;
        this.passwordEncoder = passwordEncoder;
        this.inactiviteJours = inactiviteJours;
    }

    @Transactional
    public UserResponse register(RegisterRequest request) {
        String numero = request.matricule().trim().toUpperCase(Locale.ROOT);
        String email = normaliserEmail(request.email());
        verifierEmailLibre(email);

        Matricule matricule = matriculeDao.findByNumero(numero)
                .orElseThrow(() -> new IllegalArgumentException("Matricule inconnu"));
        if (!email.equalsIgnoreCase(matricule.getEmail())) {
            throw new IllegalArgumentException("L'email ne correspond pas au matricule");
        }
        if (matricule.isUtilise()) {
            throw new IllegalArgumentException("Ce matricule est déjà associé à un compte");
        }

        matricule.setUtilise(true);
        matriculeDao.save(matricule);

        Student student = new Student();
        student.setFullName(request.prenom().trim() + " " + request.nom().trim());
        student.setEmail(email);
        student.setPassword(passwordEncoder.encode(request.password()));
        student.setStatut(StatutCompte.EN_ATTENTE);
        student.setDerniereConnexion(null);
        student.setMatricule(matricule);
        return toResponse(userDao.save(student));
    }

    @Transactional
    public UserResponse createProf(CreateProfRequest request) {
        String email = normaliserEmail(request.email());
        verifierEmailLibre(email);

        Prof prof = new Prof();
        prof.setFullName(request.fullName().trim());
        prof.setEmail(email);
        prof.setPassword(passwordEncoder.encode(request.password()));
        prof.setStatut(StatutCompte.ACTIF);
        prof.setDerniereConnexion(LocalDateTime.now());
        return toResponse(userDao.save(prof));
    }

    @Transactional
    public UserResponse enregistrerConnexion(String email) {
        User user = trouverParEmail(email);
        if (user.getStatut() == StatutCompte.BANNI || user.getStatut() == StatutCompte.EN_ATTENTE) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, messageStatut(user.getStatut()));
        }
        if (user.getStatut() == StatutCompte.INACTIF) {
            user.setStatut(StatutCompte.ACTIF);
        }
        user.setDerniereConnexion(LocalDateTime.now());
        userDao.save(user);
        return toResponse(user);
    }

    public UserResponse getByEmail(String email) {
        return toResponse(trouverParEmail(email));
    }

    @Transactional
    public void changePassword(String email, ChangePasswordRequest request) {
        User user = trouverParEmail(email);
        if (!passwordEncoder.matches(request.oldPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Ancien mot de passe incorrect");
        }
        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userDao.save(user);
    }

    @Transactional
    public void resetPassword(String email, String newPassword) {
        User user = trouverParEmail(email);
        user.setPassword(passwordEncoder.encode(newPassword));
        userDao.save(user);
    }

    @Transactional
    public UserResponse modifierProfil(String email, ProfileRequest request) {
        User user = trouverParEmail(email);
        user.setFullName(request.prenom().trim() + " " + request.nom().trim());
        return toResponse(userDao.save(user));
    }

    @Transactional
    public UserResponse modifierNomPrenomParAdmin(Integer id, ProfileRequest request) {
        User user = trouverParId(id);
        verifierCibleNonAdmin(user);
        user.setFullName(request.prenom().trim() + " " + request.nom().trim());
        return toResponse(userDao.save(user));
    }

    @Transactional
    public void deleteOwnAccount(String email, String password) {
        User user = trouverParEmail(email);
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new IllegalArgumentException("Mot de passe incorrect");
        }
        if (user instanceof Admin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Un administrateur ne peut pas supprimer son propre compte");
        }
        supprimer(user);
    }

    public List<UserResponse> listUsers(String statut) {
        List<User> utilisateurs = (statut == null || statut.isBlank())
                ? userDao.findAll()
                : userDao.findByStatut(parseStatut(statut));
        return utilisateurs.stream()
                .filter(user -> !(user instanceof Admin))
                .map(this::toResponse)
                .toList();
    }

    private StatutCompte parseStatut(String statut) {
        try {
            return StatutCompte.valueOf(statut.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Statut invalide");
        }
    }

    @Transactional
    public UserResponse updateStatut(Integer id, String statut) {
        User user = trouverParId(id);
        verifierCibleNonAdmin(user);
        StatutCompte valeur = parseStatut(statut);
        if (valeur == StatutCompte.EN_ATTENTE) {
            throw new IllegalArgumentException("Impossible de mettre un compte en attente depuis l'administration");
        }
        user.setStatut(valeur);
        return toResponse(userDao.save(user));
    }

    @Transactional
    public void deleteUserByAdmin(Integer id) {
        User user = trouverParId(id);
        verifierCibleNonAdmin(user);
        supprimer(user);
    }

    @Scheduled(cron = "0 0 3 * * *")
    @Transactional
    public void desactiverInactifsAutomatique() {
        desactiverComptesInactifs(null);
    }

    @Transactional
    public int desactiverComptesInactifs(Long jours) {
        if (jours != null && jours < 0) {
            throw new IllegalArgumentException("Le nombre de jours doit être positif ou nul");
        }
        long nombreJours = jours == null ? inactiviteJours : jours;
        LocalDateTime limite = LocalDateTime.now().minusDays(nombreJours);
        int nombre = 0;
        for (User user : userDao.findAll()) {
            boolean concerne = "STUDENT".equals(user.getRole()) || "PROF".equals(user.getRole());
            boolean inactif = user.getDerniereConnexion() != null
                    && user.getDerniereConnexion().isBefore(limite);
            if (concerne && user.getStatut() == StatutCompte.ACTIF && inactif) {
                user.setStatut(StatutCompte.INACTIF);
                userDao.save(user);
                nombre++;
            }
        }
        return nombre;
    }

    public UserResponse toResponse(User user) {
        String matricule = null;
        if (user instanceof Student student && student.getMatricule() != null) {
            matricule = student.getMatricule().getNumero();
        }
        return new UserResponse(user.getId(), user.getFullName(), user.getEmail(), user.getRole(), matricule, user.getStatut(), user.getDerniereConnexion());
    }

    private void supprimer(User user) {
        commentaireDao.deleteByAuteurId(user.getId());
        publicationDao.deleteByAuteurId(user.getId());

        Matricule matricule = null;
        if (user instanceof Student student) {
            matricule = student.getMatricule();
        }
        userDao.delete(user);
        userDao.flush();

        if (matricule != null) {
            matricule.setUtilise(false);
            matriculeDao.save(matricule);
        }
    }

    private void verifierEmailLibre(String email) {
        if (userDao.existsByEmail(email)) {
            throw new IllegalArgumentException("Cet email est déjà utilisé");
        }
    }

    private User trouverParEmail(String email) {
        return userDao.findByEmail(normaliserEmail(email))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
    }

    private User trouverParId(Integer id) {
        return userDao.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
    }

    private void verifierCibleNonAdmin(User user) {
        if (user instanceof Admin) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Action impossible sur un compte administrateur");
        }
    }

    private String messageStatut(StatutCompte statut) {
        if (statut == StatutCompte.EN_ATTENTE) {
            return "Votre compte est en attente, veuillez patienter";
        }
        if (statut == StatutCompte.INACTIF) {
            return "Compte inactif, contactez l'administrateur";
        }
        if (statut == StatutCompte.BANNI) {
            return "Compte banni";
        }
        return "Compte non autorisé";
    }

    private String normaliserEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}