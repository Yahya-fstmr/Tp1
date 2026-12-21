package mr.fst.mesnotes;

import com.google.gson.Gson;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParseException;
import com.google.gson.JsonParser;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.math.BigDecimal;
import java.sql.SQLException;
import java.util.LinkedHashMap;
import java.util.Map;

@WebServlet("/api/decisions/*")
public class DecisionServlet extends HttpServlet {

    private final DecisionDao dao = new DecisionDao();
    private final Gson gson = new Gson();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        try {
            envoyer(resp, 200, dao.aTraiter());
        } catch (SQLException e) {
            erreur500(resp);
        }
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        req.setCharacterEncoding("UTF-8");

        // Identifiant
        int id;
        try {
            id = Integer.parseInt(req.getPathInfo().substring(1));
        } catch (Exception e) {
            Map<String, String> champs = new LinkedHashMap<>();
            champs.put("id", "doit être un entier");
            erreur(resp, 400, "Requête invalide", "Identifiant non numérique", champs);
            return;
        }

        // Corps JSON
        JsonObject body;
        try {
            JsonElement el = JsonParser.parseReader(req.getReader());
            if (el == null || !el.isJsonObject()) {
                throw new JsonParseException("objet attendu");
            }
            body = el.getAsJsonObject();
        } catch (JsonParseException | IllegalStateException e) {
            erreur(resp, 400, "Requête invalide", "JSON mal formé", new LinkedHashMap<>());
            return;
        }

        // Validation champ par champ
        Map<String, String> champs = new LinkedHashMap<>();

        String statut = texte(body, "statut");
        if (statut == null || !(statut.equals("acceptee") || statut.equals("refusee"))) {
            champs.put("statut", "doit valoir acceptee ou refusee");
        }

        String reponse = texte(body, "reponse");
        if (reponse == null || reponse.trim().isEmpty() || reponse.length() > 500) {
            champs.put("reponse", "texte non vide de 500 caractères au plus");
        }

        Double nouvelle = null;
        if (body.has("nouvelleValeur") && !body.get("nouvelleValeur").isJsonNull()) {
            JsonElement v = body.get("nouvelleValeur");
            if (!v.isJsonPrimitive() || !v.getAsJsonPrimitive().isNumber()) {
                champs.put("nouvelleValeur", "doit être un nombre");
            } else {
                BigDecimal bd = v.getAsBigDecimal();
                if (bd.compareTo(BigDecimal.ZERO) < 0
                        || bd.compareTo(BigDecimal.valueOf(20)) > 0
                        || bd.stripTrailingZeros().scale() > 2) {
                    champs.put("nouvelleValeur", "doit être entre 0 et 20, avec deux décimales au plus");
                } else if (!"acceptee".equals(statut)) {
                    champs.put("nouvelleValeur", "permise seulement pour une réclamation acceptée");
                } else {
                    nouvelle = bd.doubleValue();
                }
            }
        }

        if (!champs.isEmpty()) {
            erreur(resp, 400, "Requête invalide", "Champs invalides", champs);
            return;
        }

        try {
            envoyer(resp, 200, dao.decider(id, statut, reponse.trim(), nouvelle));
        } catch (DecisionDao.DecisionException e) {
            erreur(resp, e.code, e.code == 404 ? "Introuvable" : "Conflit",
                   e.getMessage(), new LinkedHashMap<>());
        } catch (SQLException e) {
            erreur500(resp);
        }
    }

    // ---------- utilitaires ----------

    private String texte(JsonObject o, String cle) {
        JsonElement e = o.get(cle);
        return (e != null && e.isJsonPrimitive() && e.getAsJsonPrimitive().isString())
                ? e.getAsString() : null;
    }

    private void erreur500(HttpServletResponse resp) throws IOException {
        erreur(resp, 500, "Erreur serveur", "Une erreur est survenue", new LinkedHashMap<>());
    }

    private void erreur(HttpServletResponse resp, int code, String erreur, String message,
                        Map<String, String> champs) throws IOException {
        Map<String, Object> corps = new LinkedHashMap<>();
        corps.put("erreur", erreur);
        corps.put("message", message);
        corps.put("champs", champs);
        envoyer(resp, code, corps);
    }

    private void envoyer(HttpServletResponse resp, int code, Object objet) throws IOException {
        resp.setStatus(code);
        resp.setContentType("application/json");
        resp.setCharacterEncoding("UTF-8");
        resp.getWriter().write(gson.toJson(objet));
    }
}
