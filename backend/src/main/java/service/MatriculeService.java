package service;

import dao.MatriculeDao;
import dto.MatriculeRequest;
import dto.MatriculeResponse;
import entites.Matricule;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;

@Service
public class MatriculeService {

    private final MatriculeDao matriculeDao;

    public MatriculeService(MatriculeDao matriculeDao) {
        this.matriculeDao = matriculeDao;
    }

    public List<MatriculeResponse> lister() {
        return matriculeDao.findAllByOrderByNumeroAsc().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public MatriculeResponse creer(MatriculeRequest request) {
        String numero = normaliserNumero(request.numero());
        String email = normaliserEmail(request.email());
        verifierNumeroLibre(numero, null);
        verifierEmailLibre(email, null);

        Matricule matricule = new Matricule();
        matricule.setNumero(numero);
        matricule.setEmail(email);
        matricule.setUtilise(false);
        return toResponse(matriculeDao.save(matricule));
    }

    @Transactional
    public MatriculeResponse modifier(Integer id, MatriculeRequest request) {
        Matricule matricule = trouver(id);
        String numero = normaliserNumero(request.numero());
        String email = normaliserEmail(request.email());
        verifierNumeroLibre(numero, id);
        verifierEmailLibre(email, id);

        matricule.setNumero(numero);
        matricule.setEmail(email);
        return toResponse(matriculeDao.save(matricule));
    }

    @Transactional
    public void supprimer(Integer id) {
        Matricule matricule = trouver(id);
        if (matricule.isUtilise()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Impossible de supprimer un matricule déjà utilisé");
        }
        matriculeDao.delete(matricule);
    }

    private Matricule trouver(Integer id) {
        return matriculeDao.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Matricule introuvable"));
    }

    private void verifierNumeroLibre(String numero, Integer id) {
        matriculeDao.findByNumero(numero).ifPresent(existant -> { if (id == null || !existant.getId().equals(id)) { throw new IllegalArgumentException("Ce matricule existe déjà"); } });
    }

    private void verifierEmailLibre(String email, Integer id) {
        matriculeDao.findByEmail(email).ifPresent(existant -> { if (id == null || !existant.getId().equals(id)) { throw new IllegalArgumentException("Cet email est déjà associé à un matricule"); } });
    }

    private String normaliserNumero(String numero) {
        return numero.trim().toUpperCase(Locale.ROOT);
    }

    private String normaliserEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private MatriculeResponse toResponse(Matricule matricule) {
        return new MatriculeResponse(matricule.getId(), matricule.getNumero(), matricule.getEmail(), matricule.isUtilise());
    }
}