package controller;

import dto.AuthResponse;
import dto.AuthTokens;
import dto.ChangePasswordRequest;
import dto.DeleteAccountRequest;
import dto.ForgotPasswordRequest;
import dto.LoginRequest;
import dto.ProfileRequest;
import dto.RefreshTokenRequest;
import dto.RegisterRequest;
import dto.UserResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import security.CustomUserDetailsService;
import security.JwtService;
import service.RefreshTokenService;
import service.UserService;

import java.util.Locale;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final AuthenticationManager authenticationManager;
    private final CustomUserDetailsService userDetailsService;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;

    public AuthController(UserService userService,
                          AuthenticationManager authenticationManager,
                          CustomUserDetailsService userDetailsService,
                          JwtService jwtService,
                          RefreshTokenService refreshTokenService) {
        this.userService = userService;
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
        this.jwtService = jwtService;
        this.refreshTokenService = refreshTokenService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse register(@Valid @RequestBody RegisterRequest request) {
        return userService.register(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.email().trim().toLowerCase(Locale.ROOT),
                        request.password()
                )
        );

        String email = authentication.getName();
        UserResponse profil = userService.enregistrerConnexion(email);
        UserDetails utilisateur = userDetailsService.loadUserByUsername(email);
        AuthTokens jetons = refreshTokenService.generer(utilisateur);

        return AuthResponse.of(jetons, profil);
    }

    @PostMapping("/refresh")
    public AuthResponse refresh(@Valid @RequestBody RefreshTokenRequest request) {
        AuthTokens jetons = refreshTokenService.renouveler(request.refreshToken());
        String email = jwtService.extraireEmail(jetons.accessToken());
        return AuthResponse.of(jetons, userService.getByEmail(email));
    }

    @PostMapping("/logout")
    public Map<String, String> logout(@RequestBody(required = false) RefreshTokenRequest request) {
        if (request != null) {
            refreshTokenService.revoquer(request.refreshToken());
        }
        SecurityContextHolder.clearContext();
        return Map.of("message", "Déconnecté");
    }

    @PostMapping("/forgot-password")
    public Map<String, String> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        userService.resetPassword(email, request.newPassword());
        refreshTokenService.revoquerTous(email);
        return Map.of("message", "Mot de passe réinitialisé");
    }

    @PutMapping("/password")
    public Map<String, String> changePassword(@Valid @RequestBody ChangePasswordRequest request,
                                              Authentication authentication) {
        String email = authentication.getName();
        userService.changePassword(email, request);
        refreshTokenService.revoquerTous(email);
        return Map.of("message", "Mot de passe modifié");
    }

    @PutMapping("/profile")
    public UserResponse updateProfile(@Valid @RequestBody ProfileRequest request, Authentication authentication) {
        return userService.modifierProfil(authentication.getName(), request);
    }

    @DeleteMapping("/account")
    public Map<String, String> deleteAccount(@Valid @RequestBody DeleteAccountRequest request,
                                             Authentication authentication) {
        String email = authentication.getName();
        userService.deleteOwnAccount(email, request.password());
        refreshTokenService.revoquerTous(email);
        SecurityContextHolder.clearContext();
        return Map.of("message", "Compte supprimé");
    }
}
