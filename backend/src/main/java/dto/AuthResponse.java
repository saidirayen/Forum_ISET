package dto;

public record AuthResponse(String accessToken, String refreshToken, String tokenType, long expiresIn, UserResponse user) {

    public static AuthResponse of(AuthTokens tokens, UserResponse user) {
        return new AuthResponse(
                tokens.accessToken(),
                tokens.refreshToken(),
                "Bearer",
                tokens.expiresIn(),
                user
        );
    }
}
