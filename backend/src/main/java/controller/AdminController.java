package controller;

import dto.CreateProfRequest;
import dto.MatriculeRequest;
import dto.MatriculeResponse;
import dto.ProfileRequest;
import dto.StatistiquesResponse;
import dto.StatutRequest;
import dto.UserResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import service.MatriculeService;
import service.StatistiquesService;
import service.UserService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserService userService;
    private final StatistiquesService statistiquesService;
    private final MatriculeService matriculeService;

    public AdminController(UserService userService, StatistiquesService statistiquesService, MatriculeService matriculeService) {
        this.userService = userService;
        this.statistiquesService = statistiquesService;
        this.matriculeService = matriculeService;
    }

    @GetMapping("/statistiques")
    public StatistiquesResponse statistiques() {
        return statistiquesService.calculer();
    }

    @PostMapping("/profs")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse createProf(@Valid @RequestBody CreateProfRequest request) {
        return userService.createProf(request);
    }

    @GetMapping("/users")
    public List<UserResponse> listUsers(@RequestParam(required = false) String statut) {
        return userService.listUsers(statut);
    }

    @PutMapping("/users/{id}/statut")
    public UserResponse updateStatut(@PathVariable Integer id, @Valid @RequestBody StatutRequest request) {
        return userService.updateStatut(id, request.statut());
    }

    @PutMapping("/users/{id}/profil")
    public UserResponse updateProfil(@PathVariable Integer id, @Valid @RequestBody ProfileRequest request) {
        return userService.modifierNomPrenomParAdmin(id, request);
    }

    @DeleteMapping("/users/{id}")
    public Map<String, String> deleteUser(@PathVariable Integer id) {
        userService.deleteUserByAdmin(id);
        return Map.of("message", "Compte supprimé");
    }

    @GetMapping("/matricules")
    public List<MatriculeResponse> listMatricules() {
        return matriculeService.lister();
    }

    @PostMapping("/matricules")
    @ResponseStatus(HttpStatus.CREATED)
    public MatriculeResponse createMatricule(@Valid @RequestBody MatriculeRequest request) {
        return matriculeService.creer(request);
    }

    @PutMapping("/matricules/{id}")
    public MatriculeResponse updateMatricule(@PathVariable Integer id, @Valid @RequestBody MatriculeRequest request) {
        return matriculeService.modifier(id, request);
    }

    @DeleteMapping("/matricules/{id}")
    public Map<String, String> deleteMatricule(@PathVariable Integer id) {
        matriculeService.supprimer(id);
        return Map.of("message", "Matricule supprimé");
    }

    @PostMapping("/inactifs/desactiver")
    public Map<String, String> desactiverInactifs(@RequestParam(required = false) Long jours) {
        int nombre = userService.desactiverComptesInactifs(jours);
        return Map.of("message", nombre + " compte(s) inactif(s) désactivé(s)");
    }
}