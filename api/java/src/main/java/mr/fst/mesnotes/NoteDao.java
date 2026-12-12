package mr.fst.mesnotes;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class NoteDao {

    public List<Map<String, Object>> parEtudiant(int etudiantId) throws SQLException {
        String sql = "SELECT id, etudiant_id, matiere_id, valeur, commentaire "
                   + "FROM note WHERE etudiant_id = ? ORDER BY id";

        try (Connection cnx = Base.connexion();
             PreparedStatement ps = cnx.prepareStatement(sql)) {
            ps.setInt(1, etudiantId);

            try (ResultSet rs = ps.executeQuery()) {
                List<Map<String, Object>> liste = new ArrayList<>();
                while (rs.next()) {
                    Map<String, Object> note = new LinkedHashMap<>();
                    note.put("id", rs.getInt("id"));
                    note.put("etudiantId", rs.getInt("etudiant_id"));
                    note.put("matiereId", rs.getInt("matiere_id"));
                    note.put("valeur", rs.getBigDecimal("valeur"));
                    note.put("commentaire", rs.getString("commentaire"));
                    liste.add(note);
                }
                return liste;
            }
        }
    }

    public void ajouter(int etudiantId, int matiereId, double valeur, String commentaire)
            throws SQLException {
        String sql = "INSERT INTO note (etudiant_id, matiere_id, valeur, commentaire) "
                   + "VALUES (?, ?, ?, ?)";

        try (Connection cnx = Base.connexion();
             PreparedStatement ps = cnx.prepareStatement(sql)) {
            ps.setInt(1, etudiantId);
            ps.setInt(2, matiereId);
            ps.setDouble(3, valeur);
            ps.setString(4, commentaire);
            ps.executeUpdate();
        }
    }
}
