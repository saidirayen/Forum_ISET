package entites;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;

@Entity
@DiscriminatorValue("STUDENT")
public class Student extends User {

    @OneToOne
    @JoinColumn(name = "matricule_id", unique = true)
    private Matricule matricule;

    @Override
    public String getRole() {
        return "STUDENT";
    }

    public Matricule getMatricule() {
        return matricule;
    }

    public void setMatricule(Matricule matricule) {
        this.matricule = matricule;
    }
}
