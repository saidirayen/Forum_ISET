package dto;

import java.time.LocalDateTime;

public record CommentaireResponse(Integer id, String contenu, LocalDateTime dateCommentaire, Integer auteurId, String auteurNom, String auteurRole, Integer publicationId) {
}
