const conteneur = document.querySelector("#cartes");
const message = document.querySelector("#message");
let matieres = [];

function nomMatiere(id) {
  const m = matieres.find((x) => x.id === id);
  return m ? m.intitule : "Matière " + id;
}

async function afficher() {
  try {
    matieres = await appeler("/api/matieres");
    const notes = await appeler("/api/notes");
    conteneur.replaceChildren(); // supprime les trois cartes d'exemple
    for (const n of notes) {
      const insuffisant = n.valeur < 10;
      const carte = document.createElement("article");
      carte.className = "carte";
      // Version volontairement naïve : sera attaquée à l'étape 8
      carte.innerHTML = `<h2>${nomMatiere(n.matiereId)}</h2>
        <p class="${insuffisant ? "insuffisant" : ""}">${n.valeur}/20${insuffisant ? " (insuffisant)" : ""}</p>
        <p>${n.commentaire}</p>`;
      conteneur.append(carte);
    }
  } catch (err) {
    message.textContent = err.message;
  }
}

if (!jeton()) {
  location.href = "index.html";
} else {
  afficher();
}