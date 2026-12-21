package mr.fst.mesnotes;

import com.google.gson.Gson;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@WebServlet("/api/matieres")
public class MatieresServlet extends HttpServlet {

    private int compteur;

    @Override
    public void init() {
        System.out.println("[MatieresServlet] init");
    }

    @Override
    public void destroy() {
        System.out.println("[MatieresServlet] destroy");
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws IOException {
        compteur++;
        System.out.println("[MatieresServlet] requête n° " + compteur);

        String sql = "SELECT id, intitule, coefficient FROM matiere ORDER BY id";
        List<Map<String, Object>> liste = new ArrayList<>();

        try (Connection cnx = Base.connexion();
             PreparedStatement ps = cnx.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {

            while (rs.next()) {
                liste.add(Map.of(
                        "id", rs.getInt("id"),
                        "intitule", rs.getString("intitule"),
                        "coefficient", rs.getInt("coefficient")));
            }
        } catch (SQLException e) {
            log("Erreur SQL", e);
            resp.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            return;
        }

        resp.setContentType("application/json;charset=UTF-8");
        resp.getWriter().write(new Gson().toJson(liste));
    }
}
