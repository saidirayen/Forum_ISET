package controller;

import dto.AnnonceRequest;
import dto.AnnonceResponse;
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
import service.AnnonceService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/annonces")
public class AnnonceController {

    private final AnnonceService annonceService;

    public AnnonceController(AnnonceService annonceService) {
        this.annonceService = annonceService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AnnonceResponse create(@Valid @RequestBody AnnonceRequest request, Authentication authentication) {
        return annonceService.creer(authentication.getName(), request);
    }

    @GetMapping
    public List<AnnonceResponse> list() {
        return annonceService.lister();
    }

    @GetMapping("/{id}")
    public AnnonceResponse get(@PathVariable Integer id) {
        return annonceService.trouver(id);
    }

    @PutMapping("/{id}")
    public AnnonceResponse update(@PathVariable Integer id, @Valid @RequestBody AnnonceRequest request, Authentication authentication) {
        return annonceService.modifier(id, authentication.getName(), request);
    }

    @DeleteMapping("/{id}")
    public Map<String, String> delete(@PathVariable Integer id, Authentication authentication) {
        annonceService.supprimer(id, authentication.getName());
        return Map.of("message", "Annonce supprimée");
    }
}
