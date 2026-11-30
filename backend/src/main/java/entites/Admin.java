package entites;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

@Entity
@DiscriminatorValue("ADMIN")
public class Admin extends Prof {

    @Override
    public String getRole() {
        return "ADMIN";
    }
}
