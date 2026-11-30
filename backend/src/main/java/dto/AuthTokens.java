package dto;

public record AuthTokens(String accessToken, String refreshToken, long expiresIn) {
}
