package dto;

import java.time.YearMonth;
import java.util.List;

public record StatistiquesResponse(long utilisateurs, long etudiants, long professeurs, long comptesActifs, long comptesEnAttente, long publications, long commentaires, long annonces, List<ParMois> publicationsParMois, List<ParMois> commentairesParMois) {

    public record ParMois(String mois, long nombre) {

        public static ParMois of(YearMonth mois, long nombre) {
            return new ParMois(mois.toString(), nombre);
        }
    }
}
