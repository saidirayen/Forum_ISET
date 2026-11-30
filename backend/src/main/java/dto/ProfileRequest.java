package dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ProfileRequest(@NotBlank(message = "Le nom est obligatoire") @Size(max = 100, message = "Le nom est trop long") String nom, @NotBlank(message = "Le prénom est obligatoire") @Size(max = 100, message = "Le prénom est trop long") String prenom) {
}