package security;

import dao.UserDao;
import entites.StatutCompte;
import entites.User;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Locale;
import java.util.Optional;

public class ActiveAccountFilter extends OncePerRequestFilter {

    private final UserDao userDao;

    public ActiveAccountFilter(UserDao userDao) {
        this.userDao = userDao;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            filterChain.doFilter(request, response);
            return;
        }

        String email = authentication.getName().trim().toLowerCase(Locale.ROOT);
        Optional<User> utilisateur = userDao.findByEmail(email);

        if (utilisateur.isEmpty()) {
            deconnecter();
            ecrireErreur(response, HttpServletResponse.SC_UNAUTHORIZED, "Utilisateur introuvable");
            return;
        }

        StatutCompte statut = utilisateur.get().getStatut();
        if (statut == StatutCompte.BANNI || statut == StatutCompte.EN_ATTENTE) {
            deconnecter();
            ecrireErreur(response, HttpServletResponse.SC_FORBIDDEN, messageStatut(statut));
            return;
        }

        filterChain.doFilter(request, response);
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

    private void deconnecter() {
        SecurityContextHolder.clearContext();
    }

    private void ecrireErreur(HttpServletResponse response, int code, String message) throws IOException {
        response.setStatus(code);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write("{\"erreur\":\"" + message + "\"}");
    }
}
