package mr.fst.mesnotes;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.NoSuchElementException;

import org.springframework.http.HttpStatus;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice
public class GestionErreurs {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Erreur validation(MethodArgumentNotValidException e) {
        Map<String, String> champs = new LinkedHashMap<>();
        e.getBindingResult().getFieldErrors()
                .forEach(f -> champs.putIfAbsent(f.getField(), f.getDefaultMessage()));
        return new Erreur("validation", "Données invalides.", champs);
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Erreur type(MethodArgumentTypeMismatchException e) {
        return new Erreur("validation", "Le paramètre " + e.getName() + " doit être un entier.", null);
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Erreur absent(MissingServletRequestParameterException e) {
        return new Erreur("validation", "Le paramètre " + e.getParameterName() + " est obligatoire.", null);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Erreur json(HttpMessageNotReadableException e) {
        return new Erreur("validation", "JSON mal formé.", null);
    }

    @ExceptionHandler(DonneeInvalide.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Erreur donnee(DonneeInvalide e) {
        return new Erreur("validation", "Données invalides.", Map.of(e.getChamp(), e.getMessage()));
    }

    @ExceptionHandler(NoSuchElementException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public Erreur introuvable(NoSuchElementException e) {
        return new Erreur("introuvable", "Note introuvable.", null);
    }
}
