package dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record MatriculeRequest(
        @NotBlank(message = "Le matricule est obligatoire")
        @Size(max = 30, message = "Le matricule est trop long")
        String numero,

        @NotBlank(message = "L'email est obligatoire")
        @Email(message = "Format d'email invalide")
        @Size(max = 255, message = "L'email est trop long")
        String email
) {
}