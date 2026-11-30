package dto;

import entites.StatutCompte;

import java.time.LocalDateTime;

public record UserResponse(Integer id, String fullName, String email, String role, String matricule, StatutCompte statut, LocalDateTime derniereConnexion) {
}
