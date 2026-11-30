package controller;

import dto.CommentaireRequest;
import dto.CommentaireResponse;
import dto.PublicationRequest;
import dto.PublicationResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import service.PublicationService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class PublicationController {

    private final PublicationService publicationService;

    public PublicationController(PublicationService publicationService) {
        this.publicationService = publicationService;
    }

    @PostMapping("/publications")
    @ResponseStatus(HttpStatus.CREATED)
    public PublicationResponse create(@Valid @RequestBody PublicationRequest request, Authentication authentication) {
        return publicationService.creer(authentication.getName(), request);
    }

    @GetMapping("/publications")
    public List<PublicationResponse> list() {
        return publicationService.lister();
    }

    @GetMapping("/publications/mes")
    public List<PublicationResponse> listMine(Authentication authentication) {
        return publicationService.listerMesPublications(authentication.getName());
    }

    @GetMapping("/publications/{id}")
    public PublicationResponse get(@PathVariable Integer id) {
        return publicationService.trouver(id);
    }

    @PutMapping("/publications/{id}")
    public PublicationResponse update(@PathVariable Integer id, @Valid @RequestBody PublicationRequest request, Authentication authentication) {
        return publicationService.modifier(id, authentication.getName(), request);
    }

    @DeleteMapping("/publications/{id}")
    public Map<String, String> delete(@PathVariable Integer id, Authentication authentication) {
        publicationService.supprimer(id, authentication.getName());
        return Map.of("message", "Publication supprimée");
    }

    @PostMapping("/publications/{id}/commentaires")
    @ResponseStatus(HttpStatus.CREATED)
    public CommentaireResponse addComment(@PathVariable Integer id, @Valid @RequestBody CommentaireRequest request, Authentication authentication) {
        return publicationService.ajouterCommentaire(id, authentication.getName(), request);
    }

    @GetMapping("/publications/{id}/commentaires")
    public List<CommentaireResponse> listComments(@PathVariable Integer id) {
        return publicationService.listerCommentaires(id);
    }

    @DeleteMapping("/commentaires/{id}")
    public Map<String, String> deleteComment(@PathVariable Integer id, Authentication authentication) {
        publicationService.supprimerCommentaire(id, authentication.getName());
        return Map.of("message", "Commentaire supprimé");
    }
}
