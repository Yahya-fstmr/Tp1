package mr.fst.mesnotes;

import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class DecisionDao {

    /** Exception portant le code HTTP (404, 409). */
    public static class DecisionException extends Exception {
        public final int code;
        public DecisionException(int code, String message) {
            super(message);
            this.code = code;
        }
    }

    public List<Map<String, Object>> aTraiter() throws SQLException {
        String sql = "SELECT r.id, r.note_id, r.etudiant_id, m.intitule, n.valeur, "
                   + "r.motif, r.deposee_le "
                   + "FROM reclamation r "
                   + "JOIN note n ON n.id = r.note_id "
                   + "JOIN matiere m ON m.id = n.matiere_id "
                   + "WHERE r.statut = 'ouverte' "
                   + "ORDER BY r.deposee_le, r.id";

        try (Connection cnx = Base.connexion();
             PreparedStatement ps = cnx.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {

            List<Map<String, Object>> liste = new ArrayList<>();
            while (rs.next()) {
                Map<String, Object> r = new LinkedHashMap<>();
                r.put("id", rs.getInt("id"));
                r.put("noteId", rs.getInt("note_id"));
                r.put("etudiantId", rs.getInt("etudiant_id"));
                r.put("matiere", rs.getString("intitule"));
                r.put("valeurActuelle", rs.getBigDecimal("valeur"));
                r.put("motif", rs.getString("motif"));
                r.put("deposeeLe", rs.getTimestamp("deposee_le").toString());
                liste.add(r);
            }
            return liste;
        }
    }

    public Map<String, Object> decider(int id, String statut, String reponse,
                                       Double nouvelleValeur)
            throws SQLException, DecisionException {

        try (Connection cnx = Base.connexion()) {
            cnx.setAutoCommit(false);
            try {
                // 1. Verrouiller la réclamation et relire son statut dans la transaction
                int noteId;
                try (PreparedStatement ps = cnx.prepareStatement(
                        "SELECT note_id, statut FROM reclamation WHERE id = ? FOR UPDATE")) {
                    ps.setInt(1, id);
                    try (ResultSet rs = ps.executeQuery()) {
                        if (!rs.next()) {
                            throw new DecisionException(404, "Réclamation inconnue");
                        }
                        if (!"ouverte".equals(rs.getString("statut"))) {
                            throw new DecisionException(409, "Réclamation déjà traitée");
                        }
                        noteId = rs.getInt("note_id");
                    }
                }

                // 2. Modifier la réclamation
                try (PreparedStatement ps = cnx.prepareStatement(
                        "UPDATE reclamation SET statut = ?, reponse = ? WHERE id = ?")) {
                    ps.setString(1, statut);
                    ps.setString(2, reponse);
                    ps.setInt(3, id);
                    ps.executeUpdate();
                }

                // 3. Modifier la note si nécessaire
                if (nouvelleValeur != null) {
                    try (PreparedStatement ps = cnx.prepareStatement(
                            "UPDATE note SET valeur = ? WHERE id = ?")) {
                        ps.setBigDecimal(1, BigDecimal.valueOf(nouvelleValeur));
                        ps.setInt(2, noteId);
                        ps.executeUpdate();
                    }
                }

                // 4. Relire la valeur de la note
                BigDecimal valeurNote;
                try (PreparedStatement ps = cnx.prepareStatement(
                        "SELECT valeur FROM note WHERE id = ?")) {
                    ps.setInt(1, noteId);
                    try (ResultSet rs = ps.executeQuery()) {
                        rs.next();
                        valeurNote = rs.getBigDecimal(1);
                    }
                }

                cnx.commit();

                Map<String, Object> res = new LinkedHashMap<>();
                res.put("id", id);
                res.put("statut", statut);
                res.put("reponse", reponse);
                res.put("noteId", noteId);
                res.put("valeurNote", valeurNote);
                return res;

            } catch (SQLException | DecisionException | RuntimeException e) {
                cnx.rollback();
                throw e;
            }
        }
    }
}
