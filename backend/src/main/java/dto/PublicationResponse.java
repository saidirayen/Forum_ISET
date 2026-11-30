package dto;

import java.time.LocalDateTime;

public record PublicationResponse(Integer id, String titre, String contenu, LocalDateTime datePublication, Integer auteurId, String auteurNom, String auteurRole, long nombreCommentaires) {
}
