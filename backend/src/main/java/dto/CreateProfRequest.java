package dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateProfRequest(
        @NotBlank(message = "Le nom complet est obligatoire")
        @Size(max = 255, message = "Le nom complet est trop long")
        String fullName,

        @NotBlank(message = "L'email est obligatoire")
        @Email(message = "Format d'email invalide")
        @Size(max = 255, message = "L'email est trop long")
        String email,

        @NotBlank(message = "Le mot de passe est obligatoire")
        @Size(min = 6, max = 72, message = "Le mot de passe doit contenir entre 6 et 72 caracteres")
        String password
) {
}
