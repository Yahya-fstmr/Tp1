function rafraichir() {
  Vue.afficherNotes(
    Modele.notes,
    (id) => Modele.nomMatiere(id),
    (note) => Modele.estInsuffisante(note)
  );
}

function ecouterLeFlux() {
  const flux = new EventSource(`${API}/api/flux?jeton=${encodeURIComponent(jeton())}`);

  flux.addEventListener('note.publiee', (e) => {
    const note = JSON.parse(e.data);
    Modele.ajouter(note);
    rafraichir();
    Vue.annoncer(`Nouvelle note en ${Modele.nomMatiere(note.matiereId)} : ${note.valeur}/20`);
  });

  flux.onerror = () => Vue.erreur('Connexion au direct perdue, nouvelle tentative…');
  flux.onopen = () => Vue.erreur('');
}

async function demarrer() {
  await Modele.charger();
  rafraichir();
  ecouterLeFlux();
}

if (!jeton()) {
  location.replace('index.html');
} else {
  demarrer().catch((err) => Vue.erreur(err.message));
}
