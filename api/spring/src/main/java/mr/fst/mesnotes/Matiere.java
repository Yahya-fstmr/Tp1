package mr.fst.mesnotes;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
@Entity
public class Matiere {
 @Id
    private Long id;

    @Column(nullable = false, unique = true, length = 10)
    private String code;

    @Column(nullable = false, length = 80)
    private String intitule;

    private int coefficient;

    protected Matiere() {
    }

    public Long getId() { return id; }
    public String getCode() { return code; }
    public String getIntitule() { return intitule; }
    public int getCoefficient() { return coefficient; }
}
