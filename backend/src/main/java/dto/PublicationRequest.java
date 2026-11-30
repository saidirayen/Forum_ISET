package dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PublicationRequest(@NotBlank(message = "Le titre est obligatoire") @Size(max = 200, message = "Le titre est trop long") String titre, @NotBlank(message = "Le contenu est obligatoire") @Size(max = 5000, message = "Le contenu est trop long") String contenu) {
}
