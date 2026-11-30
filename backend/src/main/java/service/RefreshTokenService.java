package service;

import dao.RefreshTokenDao;
import dao.UserDao;
import dto.AuthTokens;
import entites.RefreshToken;
import entites.StatutCompte;
import entites.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import security.CustomUserDetailsService;
import security.JwtService;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.Locale;
import java.util.Optional;

@Service
public class RefreshTokenService {

    private final JwtService jwtService;
    private final RefreshTokenDao refreshTokenDao;
    private final UserDao userDao;
    private final CustomUserDetailsService userDetailsService;

    public RefreshTokenService(JwtService jwtService, RefreshTokenDao refreshTokenDao, UserDao userDao,
                               CustomUserDetailsService userDetailsService) {
        this.jwtService = jwtService;
        this.refreshTokenDao = refreshTokenDao;
        this.userDao = userDao;
        this.userDetailsService = userDetailsService;
    }

    @Transactional
    public AuthTokens generer(UserDetails utilisateur) {
        String accessToken = jwtService.genererAccessToken(utilisateur);
        String refreshToken = jwtService.genererRefreshToken(utilisateur);

        enregistrer(refreshToken, utilisateur.getUsername());
        return new AuthTokens(accessToken, refreshToken, jwtService.getAccessExpirationSeconds());
    }

    @Transactional
    public AuthTokens renouveler(String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank()) {
            throw refreshInvalide();
        }

        Claims claims;
        try {
            claims = jwtService.parser(refreshToken);
        } catch (JwtException | IllegalArgumentException e) {
            throw refreshInvalide();
        }

        if (!jwtService.estRefreshToken(refreshToken)) {
            throw refreshInvalide();
        }

        String email = claims.getSubject();
        RefreshToken enregistre = refreshTokenDao.findByTokenHash(hash(refreshToken))
                .orElseThrow(RefreshTokenService::refreshInvalide);

        if (enregistre.isRevoque() || enregistre.getExpiration().isBefore(LocalDateTime.now())) {
            refreshTokenDao.delete(enregistre);
            throw refreshInvalide();
        }

        Optional<User> utilisateur = userDao.findByEmail(email.trim().toLowerCase(Locale.ROOT));
        if (utilisateur.isEmpty() || statutBloque(utilisateur.get().getStatut())) {
            refreshTokenDao.deleteByEmail(email);
            throw refreshInvalide();
        }

        refreshTokenDao.delete(enregistre);

        try {
            return generer(userDetailsService.loadUserByUsername(email));
        } catch (UsernameNotFoundException e) {
            throw refreshInvalide();
        }
    }

    @Transactional
    public void revoquer(String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank()) {
            return;
        }
        refreshTokenDao.findByTokenHash(hash(refreshToken)).ifPresent(refreshTokenDao::delete);
    }

    @Transactional
    public void revoquerTous(String email) {
        if (email == null || email.isBlank()) {
            return;
        }
        refreshTokenDao.deleteByEmail(email.trim().toLowerCase(Locale.ROOT));
    }

    private void enregistrer(String refreshToken, String email) {
        RefreshToken entity = new RefreshToken();
        entity.setEmail(email.trim().toLowerCase(Locale.ROOT));
        entity.setTokenHash(hash(refreshToken));
        entity.setExpiration(LocalDateTime.now().plusNanos(jwtService.getRefreshExpirationMs() * 1_000_000L));
        refreshTokenDao.save(entity);
    }

    private boolean statutBloque(StatutCompte statut) {
        return statut == StatutCompte.BANNI || statut == StatutCompte.EN_ATTENTE || statut == StatutCompte.INACTIF;
    }

    private static ResponseStatusException refreshInvalide() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Refresh token invalide");
    }

    private static String hash(String jeton) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(jeton.getBytes(StandardCharsets.UTF_8));
            StringBuilder resultat = new StringBuilder(digest.length * 2);
            for (byte octet : digest) {
                resultat.append(String.format(Locale.ROOT, "%02x", octet));
            }
            return resultat.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 indisponible", e);
        }
    }
}
