const VueDecisions = {

  creer(balise, texte, classe) {
    const el = document.createElement(balise);
    if (texte !== undefined) el.textContent = texte;
    if (classe) el.className = classe;
    return el;
  },

  matiereChoisie() {
    return document.getElementById("filtre-matiere").value;
  },

  remplirFiltre(matieres) {
    const select = document.getElementById("filtre-matiere");
    const courante = select.value;
    select.replaceChildren(new Option("Toutes les matières", ""));
    for (const m of matieres) {
      select.append(new Option(m, m));
    }
    if (matieres.includes(courante)) select.value = courante;
  },

  afficherMessage(texte, estErreur) {
    const p = document.getElementById("message");
    p.textContent = texte;
    p.className = estErreur ? "message erreur" : "message succes";
  },

  afficherCartes(reclamations, surDecision) {
    const conteneur = document.getElementById("liste");
    conteneur.replaceChildren();
    if (reclamations.length === 0) {
      conteneur.append(this.creer("p", "Aucune réclamation ouverte."));
      return;
    }
    for (const r of reclamations) {
      conteneur.append(this.construireCarte(r, surDecision));
    }
  },

  construireCarte(r, surDecision) {
    const carte = this.creer("article", undefined, "carte-reclamation");
    carte.append(this.creer("h2", r.matiere));

    const infos = this.creer("dl");
    const ajouter = (terme, valeur) => {
      infos.append(this.creer("dt", terme), this.creer("dd", String(valeur)));
    };
    ajouter("Étudiant", "n° " + r.etudiantId);
    ajouter("Note actuelle", r.valeurActuelle);
    ajouter("Déposée le", r.deposeeLe);
    ajouter("Motif", r.motif);
    carte.append(infos);

    const form = this.creer("form");
    form.noValidate = true;

    const select = document.createElement("select");
    select.name = "statut";
    select.id = "statut-" + r.id;
    select.append(new Option("Choisir…", ""),
                  new Option("Accepter", "acceptee"),
                  new Option("Refuser", "refusee"));
    form.append(this.champ(r.id, "statut", "Décision", select));

    const note = document.createElement("input");
    note.type = "text";
    note.inputMode = "decimal";
    note.name = "nouvelleValeur";
    note.id = "nouvelleValeur-" + r.id;
    form.append(this.champ(r.id, "nouvelleValeur", "Nouvelle note (facultative, 0 à 20)", note));

    const reponse = document.createElement("textarea");
    reponse.name = "reponse";
    reponse.id = "reponse-" + r.id;
    reponse.rows = 3;
    reponse.maxLength = 500;
    form.append(this.champ(r.id, "reponse", "Réponse à l'étudiant", reponse));

    const bouton = this.creer("button", "Enregistrer la décision");
    bouton.type = "submit";
    form.append(bouton);

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      surDecision(r.id, this.lireFormulaire(form), form);
    });

    carte.append(form);
    return carte;
  },

  champ(id, nom, libelle, controle) {
    const div = this.creer("div", undefined, "champ");
    const label = this.creer("label", libelle);
    label.htmlFor = controle.id;
    const erreur = this.creer("span", "", "erreur-champ");
    erreur.id = "erreur-" + nom + "-" + id;
    erreur.dataset.erreur = nom;
    controle.setAttribute("aria-describedby", erreur.id);
    div.append(label, controle, erreur);
    return div;
  },

  lireFormulaire(form) {
    return {
      statut: form.elements.statut.value,
      nouvelleValeur: form.elements.nouvelleValeur.value,
      reponse: form.elements.reponse.value
    };
  },

  effacerErreurs(form) {
    for (const span of form.querySelectorAll(".erreur-champ")) span.textContent = "";
  },

  afficherErreurs(form, champs) {
    this.effacerErreurs(form);
    for (const [nom, msg] of Object.entries(champs || {})) {
      const span = form.querySelector('[data-erreur="' + nom + '"]');
      if (span) span.textContent = msg;
    }
  }
};
