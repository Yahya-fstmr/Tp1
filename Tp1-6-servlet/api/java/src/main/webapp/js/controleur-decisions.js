const ControleurDecisions = {
  reclamations: [],

  async init() {
    document.getElementById("filtre-matiere")
      .addEventListener("change", () => this.afficher());
    await this.charger();
  },

  async charger() {
    try {
      this.reclamations = await ModeleDecisions.lister();
      const matieres = [...new Set(this.reclamations.map(r => r.matiere))].sort();
      VueDecisions.remplirFiltre(matieres);
      this.afficher();
    } catch (e) {
      VueDecisions.afficherMessage(e.message, true);
    }
  },

  afficher() {
    const m = VueDecisions.matiereChoisie();
    const visibles = m ? this.reclamations.filter(r => r.matiere === m) : this.reclamations;
    VueDecisions.afficherCartes(visibles,
      (id, saisie, form) => this.decider(id, saisie, form));
  },

  async decider(id, saisie, form) {
    const donnees = { statut: saisie.statut, reponse: saisie.reponse };
    const brut = saisie.nouvelleValeur.trim().replace(",", ".");
    if (brut !== "") {
      const n = Number(brut);
      donnees.nouvelleValeur = Number.isNaN(n) ? brut : n;
    }

    try {
      const res = await ModeleDecisions.decider(id, donnees);
      if (res.ok) {
        await this.charger();
        VueDecisions.afficherMessage(
          "Réclamation n° " + id + " traitée (" + res.corps.statut +
          "), valeur de la note : " + res.corps.valeurNote + ".", false);
      } else if (res.code === 400) {
        VueDecisions.afficherMessage(res.corps.message || "Données invalides.", true);
        VueDecisions.afficherErreurs(form, res.corps.champs);
      } else {
        await this.charger();
        VueDecisions.afficherMessage(res.corps.message || "Erreur " + res.code, true);
      }
    } catch (e) {
      VueDecisions.afficherMessage("Le serveur ne répond pas.", true);
    }
  }
};

document.addEventListener("DOMContentLoaded", () => ControleurDecisions.init());
