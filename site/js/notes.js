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
    conteneur.replaceChildren(); // supprime les cartes d'exemple
    for (const n of notes) {
      const insuffisant = n.valeur < 10;

      const carte = document.createElement("article");
      carte.className = "carte";

      const titre = document.createElement("h2");
      titre.textContent = nomMatiere(n.matiereId);

      const valeur = document.createElement("p");
      if (insuffisant) valeur.className = "insuffisant";
      valeur.textContent = `${n.valeur}/20${insuffisant ? " (insuffisant)" : ""}`;

      const commentaire = document.createElement("p");
      commentaire.textContent = n.commentaire; // affiché comme du texte, jamais interprété

      carte.append(titre, valeur, commentaire);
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