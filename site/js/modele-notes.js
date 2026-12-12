const Modele = {
  matieres: [],
  notes: [],

  async charger() {
    // Adapter les chemins à ceux de votre API
    this.matieres = await appeler('/api/matieres');
    this.notes = await appeler('/api/notes');
  },

  ajouter(note) {
    this.notes.push(note);
  },

  nomMatiere(id) {
    const matiere = this.matieres.find((m) => m.id === id);
    return matiere ? matiere.intitule : 'Matière inconnue';
  },

  estInsuffisante(note) {
    return note.valeur < 10;
  }
};
