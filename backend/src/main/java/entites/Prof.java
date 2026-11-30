package entites;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

@Entity
@DiscriminatorValue("PROF")
public class Prof extends User {

    @Override
    public String getRole() {
        return "PROF";
    }
}
