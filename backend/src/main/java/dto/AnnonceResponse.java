package dto;

import java.time.LocalDateTime;

public record AnnonceResponse(Integer id, String titre, String contenu, LocalDateTime dateCreation, Integer auteurId, String auteurNom, String auteurRole) {
}
