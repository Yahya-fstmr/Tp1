package mr.fst.mesnotes;

import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NoteService {

    private final NoteRepository notes;
    private final MatiereRepository matieres;

    public NoteService(NoteRepository notes, MatiereRepository matieres) {
        this.notes = notes;
        this.matieres = matieres;
    }

    public List<NoteVue> deEtudiant(Long etudiantId) {
        return notes.findByEtudiantIdOrderById(etudiantId).stream().map(NoteVue::de).toList();
    }

    public NoteVue une(Long id) {
        return NoteVue.de(notes.findById(id).orElseThrow());
    }

    public Moyenne moyenne(Long etudiantId) {
        Double m = notes.moyenne(etudiantId);
        if (m == null) {
            return new Moyenne(null, false);
        }
        double arrondie = Math.round(m * 100) / 100.0;
        return new Moyenne(arrondie, arrondie >= 10);
    }

    public NoteVue publier(NouvelleNote n) {
        Matiere matiere = matieres.findById(n.matiereId())
                .orElseThrow(() -> new DonneeInvalide("matiereId", "matière inconnue"));
        Note note = new Note(n.etudiantId(), n.valeur(), n.commentaire() == null ? "" : n.commentaire(), matiere);
        return NoteVue.de(notes.save(note));
    }

    @Transactional
    public NoteVue corriger(Long id, Correction c) {
        Note note = notes.findById(id).orElseThrow();
        note.setValeur(c.valeur());
        return NoteVue.de(note);
    }

    public void supprimer(Long id) {
        if (!notes.existsById(id)) {
            throw new NoSuchElementException("Note introuvable");
        }
        notes.deleteById(id);
    }
}
