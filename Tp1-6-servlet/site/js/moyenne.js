const message = document.querySelector("#message");

async function afficherMoyenne() {
  try {
    const utilisateur = JSON.parse(sessionStorage.getItem("utilisateur"));
    const donnees = await appeler(`/api/etudiants/${utilisateur.id}/moyenne`);
    document.querySelector("#moyenne").textContent = `Moyenne : ${donnees.moyenne}/20`;
    document.querySelector("#resultat").textContent = donnees.admis ? "Admis" : "Non admis";
  } catch (err) {
    message.textContent = err.message;
  }
}

if (!jeton()) {
  location.href = "index.html";
} else {
  afficherMoyenne();
}