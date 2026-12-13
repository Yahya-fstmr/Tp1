package mr.fst.mesnotes;

import java.util.Map;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record Erreur(String erreur, String message, Map<String, String> champs) {
}
