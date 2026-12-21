const form = document.querySelector("#saisie");
const message = document.querySelector("#message");

async function chargerEtudiants() {
  const liste = await appeler("/api/etudiants");
  const select = form.elements["etudiantId"];
  // On garde l'option vide « Choisir… » et on retire les étudiants d'exemple
  select.querySelectorAll('option:not([value=""])').forEach((o) => o.remove());
  for (const e of liste) {
    const option = document.createElement("option");
    option.value = e.id;
    option.textContent = e.nom;
    select.append(option);
  }
}

form.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  message.replaceChildren();
  const corps = {
    etudiantId: Number(form.elements["etudiantId"].value), // un formulaire ne donne que du texte
    matiereId: Number(form.elements["matiereId"].value),
    valeur: Number(form.elements["valeur"].value),
  };
  const commentaire = form.elements["commentaire"].value;
  if (commentaire) corps.commentaire = commentaire;

  try {
    const note = await appeler("/api/notes", { methode: "POST", corps });
    message.textContent = `Note publiée (n° ${note.id})`;
    form.reset();
  } catch (err) {
    if (err.champs) {
      for (const [champ, texte] of Object.entries(err.champs)) {
        const ligne = document.createElement("span");
        ligne.textContent = `${champ} : ${texte}`;
        message.append(ligne, document.createElement("br"));
      }
    } else {
      message.textContent = err.message;
    }
  }
});

if (!jeton()) {
  location.href = "index.html";
} else {
  chargerEtudiants().catch((err) => { message.textContent = err.message; });
}