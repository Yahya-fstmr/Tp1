package mr.fst.mesnotes;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
@Entity
public class Note {@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long etudiantId;

    private double valeur;

    @Column(length = 500)
    private String commentaire;

    @ManyToOne(optional = false)
    private Matiere matiere;

    protected Note() {
    }

    public Note(Long etudiantId, double valeur, String commentaire, Matiere matiere) {
        this.etudiantId = etudiantId;
        this.valeur = valeur;
        this.commentaire = commentaire;
        this.matiere = matiere;
    }

    public Long getId() { return id; }
    public Long getEtudiantId() { return etudiantId; }
    public double getValeur() { return valeur; }
    public String getCommentaire() { return commentaire; }
    public Matiere getMatiere() { return matiere; }

    public void setValeur(double valeur) { this.valeur = valeur; }
}
