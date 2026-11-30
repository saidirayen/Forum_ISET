package security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.UUID;

@Component
public class JwtService {

    private static final String TYPE_ACCESS = "access";
    private static final String TYPE_REFRESH = "refresh";

    private final SecretKey cle;
    private final long accessExpirationMs;
    private final long refreshExpirationMs;

    public JwtService(
            @Value("${jwt.secret}") String secret,
            @Value("${jwt.access-expiration-ms:60000}") long accessExpirationMs,
            @Value("${jwt.refresh-expiration-ms:604800000}") long refreshExpirationMs) {
        this.cle = Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
        this.accessExpirationMs = accessExpirationMs;
        this.refreshExpirationMs = refreshExpirationMs;
    }

    public String genererAccessToken(UserDetails utilisateur) {
        return construire(utilisateur, TYPE_ACCESS, accessExpirationMs);
    }

    public String genererRefreshToken(UserDetails utilisateur) {
        return construire(utilisateur, TYPE_REFRESH, refreshExpirationMs);
    }

    public Claims parser(String jeton) {
        return Jwts.parser()
                .verifyWith(cle)
                .build()
                .parseSignedClaims(jeton)
                .getPayload();
    }

    public String extraireEmail(String jeton) {
        return parser(jeton).getSubject();
    }

    public boolean estAccessToken(String jeton) {
        return TYPE_ACCESS.equals(parser(jeton).get("type", String.class));
    }

    public boolean estRefreshToken(String jeton) {
        return TYPE_REFRESH.equals(parser(jeton).get("type", String.class));
    }

    public long getAccessExpirationSeconds() {
        return accessExpirationMs / 1000;
    }

    public long getRefreshExpirationMs() {
        return refreshExpirationMs;
    }

    public boolean estValide(String jeton) {
        try {
            parser(jeton);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    private String construire(UserDetails utilisateur, String type, long dureeMs) {
        long maintenant = System.currentTimeMillis();
        String role = utilisateur.getAuthorities().stream()
                .findFirst()
                .map(GrantedAuthority::getAuthority)
                .orElse("");

        return Jwts.builder()
                .subject(utilisateur.getUsername())
                .claim("role", role)
                .claim("type", type)
                .issuedAt(new Date(maintenant))
                .expiration(new Date(maintenant + dureeMs))
                .id(UUID.randomUUID().toString())
                .signWith(cle)
                .compact();
    }
}
