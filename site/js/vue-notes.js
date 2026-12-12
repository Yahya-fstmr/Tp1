const Vue = {
  minuterie: null,

  afficherNotes(notes, nomMatiere, estInsuffisante) {
    const cartes = document.querySelector('#cartes');
    cartes.replaceChildren();

    for (const note of notes) {
      const article = document.createElement('article');
      article.className = 'carte';

      const titre = document.createElement('h2');
      titre.textContent = nomMatiere(note.matiereId);

      const valeur = document.createElement('p');
      valeur.textContent = `${note.valeur}/20`;
      if (estInsuffisante(note)) {
        valeur.className = 'insuffisant';
        valeur.textContent += ' (insuffisant)';
      }

      const date = document.createElement('time');
      date.dateTime = note.publieeLe;
      date.textContent = new Date(note.publieeLe).toLocaleDateString('fr-FR');

      article.append(titre, valeur, date);
      cartes.append(article);
    }
  },

  annoncer(texte) {
    const banniere = document.querySelector('#banniere');
    banniere.textContent = texte;
    banniere.hidden = false;

    clearTimeout(this.minuterie);
    this.minuterie = setTimeout(() => {
      banniere.hidden = true;
    }, 5000);
  },

  erreur(texte) {
    document.querySelector('#message').textContent = texte;
  }
};
