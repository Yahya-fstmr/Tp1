package mr.fst.mesnotes;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record NouvelleNote(
        @NotNull Long etudiantId,
        @NotNull Long matiereId,
        @NotNull @DecimalMin(value = "0", message = "nombre entre 0 et 20, deux décimales au plus") @DecimalMax(value = "20", message = "nombre entre 0 et 20, deux décimales au plus") @Digits(integer = 2, fraction = 2, message = "nombre entre 0 et 20, deux décimales au plus") Double valeur,
        @Size(max = 500, message = "texte de 500 caractères au plus") String commentaire) {
}
