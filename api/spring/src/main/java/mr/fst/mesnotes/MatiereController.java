package mr.fst.mesnotes;


import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/matieres")
public class MatiereController {

    private final MatiereRepository matieres;

    public MatiereController(MatiereRepository matieres) {
        this.matieres = matieres;
    }

    @GetMapping
    public List<Matiere> toutes() {
        return matieres.findAll(Sort.by("id"));
    }
}
