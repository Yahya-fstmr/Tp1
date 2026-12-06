const form = document.querySelector("#connexion");
const message = document.querySelector("#message");

form.addEventListener("submit", async (e) => {
  e.preventDefault();            // empêche l'envoi classique (GET avec le mot de passe dans l'URL)
  message.textContent = "";
  try {
    const donnees = await appeler("/api/auth/connexion", {
      methode: "POST",
      corps: {
        email: form.elements["email"].value,
        motDePasse: form.elements["motDePasse"].value,
      },
    });
    sessionStorage.setItem("jeton", donnees.jeton);
    sessionStorage.setItem("utilisateur", JSON.stringify(donnees.utilisateur));
    location.href =
      donnees.utilisateur.role === "enseignant" ? "saisie.html" : "mes-notes.html";
  } catch (err) {
    message.textContent = err.message;   // textContent, jamais innerHTML
  }
});