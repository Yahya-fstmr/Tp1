// Adresse de l'API : l'API fournie pendant le bloc 1, la vôtre ensuite.
const API = "http://localhost:3000";

function jeton() {
  return sessionStorage.getItem("jeton");
}

// Envoie une requête à l'API et renvoie le JSON reçu.
// Lève une erreur (avec .statut et .champs) si le code n'est pas 2xx.
async function appeler(chemin, { methode = "GET", corps } = {}) {
  const options = { method: methode, headers: {} };
  if (jeton()) options.headers.Authorization = `Bearer ${jeton()}`;
  if (corps !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(corps);
  }
  const rep = await fetch(API + chemin, options);
  if (rep.status === 401 && chemin !== "/api/auth/connexion") {
    sessionStorage.clear(); // jeton expiré : retour à la connexion
    location.href = "index.html";
    return;
  }
  const donnees = rep.status === 204 ? null : await rep.json();
  if (!rep.ok) {
    const err = new Error(donnees.message);
    err.statut = rep.status;
    err.champs = donnees.champs;
    throw err;
  }
  return donnees;
}