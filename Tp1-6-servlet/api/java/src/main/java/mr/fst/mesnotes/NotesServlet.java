package mr.fst.mesnotes;

import com.google.gson.Gson;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.sql.SQLException;
import java.util.Map;

@WebServlet("/api/notes")
public class NotesServlet extends HttpServlet {

    private final NoteDao dao = new NoteDao();
    private final Gson gson = new Gson();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws IOException {
        resp.setContentType("application/json;charset=UTF-8");

        int etudiantId;
        try {
            etudiantId = Integer.parseInt(req.getParameter("etudiant"));
        } catch (NumberFormatException e) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            resp.getWriter().write(gson.toJson(Map.of(
                    "erreur", "validation",
                    "message", "Le paramètre etudiant doit être un entier.")));
            return;
        }

        try {
            resp.getWriter().write(gson.toJson(dao.parEtudiant(etudiantId)));
        } catch (SQLException e) {
            e.printStackTrace();
            resp.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            resp.getWriter().write(gson.toJson(Map.of("erreur", "Erreur interne.")));
        }
    }
}
