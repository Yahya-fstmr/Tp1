package mr.fst.mesnotes;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.sql.SQLException;

@WebServlet("/releve")
public class ReleveServlet extends HttpServlet {

    private final NoteDao dao = new NoteDao();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        int etudiant;
        try {
            etudiant = Integer.parseInt(req.getParameter("etudiant"));
        } catch (NumberFormatException e) {
            resp.sendError(400);
            return;
        }
        afficher(req, resp, etudiant);
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        req.setCharacterEncoding("UTF-8");

        int etudiant;
        try {
            etudiant = Integer.parseInt(req.getParameter("etudiant"));
        } catch (NumberFormatException e) {
            resp.sendError(400);
            return;
        }

        int matiereId = 0;
        double valeur = 0;
        String commentaire = req.getParameter("commentaire");
        if (commentaire == null) {
            commentaire = "";
        }
        String erreur = null;

        try {
            matiereId = Integer.parseInt(req.getParameter("matiereId"));
            String saisie = req.getParameter("valeur");
            valeur = Double.parseDouble(saisie == null ? "" : saisie);

            if (matiereId < 1 || matiereId > 5) {
                erreur = "La matière doit être un entier de 1 à 5.";
            } else if (!(valeur >= 0 && valeur <= 20)) {
                erreur = "La note doit être comprise entre 0 et 20.";
            } else if (commentaire.length() > 500) {
                erreur = "Le commentaire dépasse 500 caractères.";
            }
        } catch (NumberFormatException e) {
            erreur = "La matière et la note doivent être des nombres.";
        }

        if (erreur != null) {
            resp.setStatus(400);
            req.setAttribute("erreur", erreur);
            afficher(req, resp, etudiant);
            return;
        }

        try {
            dao.ajouter(etudiant, matiereId, valeur, commentaire);
        } catch (SQLException e) {
            e.printStackTrace();
            resp.sendError(500);
            return;
        }
        resp.sendRedirect("releve?etudiant=" + etudiant);
    }

    private void afficher(HttpServletRequest req, HttpServletResponse resp, int etudiant)
            throws ServletException, IOException {
        try {
            req.setAttribute("etudiant", etudiant);
            req.setAttribute("notes", dao.parEtudiant(etudiant));
        } catch (SQLException e) {
            e.printStackTrace();
            resp.sendError(500);
            return;
        }
        req.getRequestDispatcher("/WEB-INF/releve.jsp").forward(req, resp);
    }
}
