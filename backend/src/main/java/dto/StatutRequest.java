package dto;

import jakarta.validation.constraints.NotBlank;

public record StatutRequest(@NotBlank(message = "Le statut est obligatoire") String statut) {
}
