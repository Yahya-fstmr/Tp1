package mr.fst.mesnotes;

import java.net.URI;
import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class NoteController {

    private final NoteService service;

    public NoteController(NoteService service) {
        this.service = service;
    }

    @GetMapping("/api/notes")
    public List<NoteVue> liste(@RequestParam("etudiant") Long etudiant) {
        return service.deEtudiant(etudiant);
    }

    @GetMapping("/api/notes/{id}")
    public NoteVue une(@PathVariable("id") Long id) {
        return service.une(id);
    }

    @GetMapping("/api/etudiants/{id}/moyenne")
    public Moyenne moyenne(@PathVariable("id") Long id) {
        return service.moyenne(id);
    }

    @PostMapping("/api/notes")
    public ResponseEntity<NoteVue> publier(@Valid @RequestBody NouvelleNote n) {
        NoteVue v = service.publier(n);
        return ResponseEntity.created(URI.create("/api/notes/" + v.id())).body(v);
    }

    @PatchMapping("/api/notes/{id}")
    public NoteVue corriger(@PathVariable("id") Long id, @Valid @RequestBody Correction c) {
        return service.corriger(id, c);
    }

    @DeleteMapping("/api/notes/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@PathVariable("id") Long id) {
        service.supprimer(id);
    }
}
