package dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CommentaireRequest(@NotBlank(message = "Le contenu est obligatoire") @Size(max = 1000, message = "Le contenu est trop long") String contenu) {
}
