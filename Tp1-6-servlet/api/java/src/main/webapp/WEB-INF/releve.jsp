<%@ page contentType="text/html;charset=UTF-8" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Relevé de l'étudiant ${etudiant}</title>
</head>
<body>
  <h1>Relevé de l'étudiant ${etudiant}</h1>

  <c:if test="${not empty erreur}">
    <p role="alert"><c:out value="${erreur}"/></p>
  </c:if>

  <table border="1">
    <tr><th>Matière</th><th>Note</th><th>Commentaire</th></tr>
    <c:forEach var="n" items="${notes}">
      <tr>
        <td>${n.matiereId}</td>
        <td>${n.valeur}/20</td>
        <td><c:out value="${n.commentaire}"/></td>
      </tr>
    </c:forEach>
  </table>

  <h2>Ajouter une note</h2>
  <form method="post" action="releve">
    <input type="hidden" name="etudiant" value="${etudiant}">
    <p>
      <label for="matiereId">Matière (1 à 5)</label>
      <input type="number" id="matiereId" name="matiereId" min="1" max="5" required>
    </p>
    <p>
      <label for="valeur">Note sur 20</label>
      <input type="number" id="valeur" name="valeur" min="0" max="20" step="0.25" required>
    </p>
    <p>
      <label for="commentaire">Commentaire</label>
      <input type="text" id="commentaire" name="commentaire" maxlength="500">
    </p>
    <button type="submit">Ajouter</button>
  </form>
</body>
</html>
