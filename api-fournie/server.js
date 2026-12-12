// API « Mes notes » fournie par l'enseignant pour le bloc 1 (séances 1 à 5).
// Respecte le contrat d'API du document de cadrage.
// Lancer : npm install puis npm start  →  http://localhost:3000
// Aucune base de données : les données sont en mémoire et repartent à zéro au redémarrage.

import express from "express";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const PORT = process.env.PORT || 3000;
const SECRET = process.env.SECRET || crypto.randomBytes(32).toString("hex");
const DUREE_JETON = 60 * 60; // 1 heure, en secondes

// ---------- Données de démonstration ----------
function hacher(motDePasse, sel = crypto.randomBytes(16).toString("hex")) {
  const h = crypto.scryptSync(motDePasse, sel, 32).toString("hex");
  return `${sel}:${h}`;
}
function verifier(motDePasse, stocke) {
  const [sel, h] = stocke.split(":");
  const essai = crypto.scryptSync(motDePasse, sel, 32);
  return crypto.timingSafeEqual(essai, Buffer.from(h, "hex"));
}

const prenoms = ["Aminetou", "Mohamed", "Fatimetou", "Ahmed", "Mariem", "Sidi", "Khadijetou", "Cheikh",
  "Aïcha", "Moussa", "Zeinabou", "Brahim", "Lalla", "Yahya", "Mariama", "Abdallahi", "Vatimetou", "Isselmou",
  "Salka", "Ely"];
const utilisateurs = [
  { id: 1, nom: "Pr. Ould Ahmed", email: "prof@fst.mr", role: "enseignant", mdp: hacher("Prof2026!") },
  { id: 2, nom: "Dr. Mint Sidi", email: "prof2@fst.mr", role: "enseignant", mdp: hacher("Prof2026!") },
];
prenoms.forEach((p, i) => utilisateurs.push({
  id: i + 3, nom: `${p} (étudiant ${i + 1})`, email: `etudiant${i + 1}@fst.mr`, role: "etudiant", mdp: hacher("Etu2026!"),
}));

const matieres = [
  { id: 1, code: "WEB", intitule: "Développement web et mobile", coefficient: 3 },
  { id: 2, code: "CRYPTO", intitule: "Cryptographie appliquée", coefficient: 3 },
  { id: 3, code: "RES", intitule: "Sécurité des réseaux", coefficient: 2 },
  { id: 4, code: "SYS", intitule: "Sécurité des systèmes", coefficient: 2 },
  { id: 5, code: "ANG", intitule: "Anglais technique", coefficient: 1 },
];

// Générateur pseudo-aléatoire fixe : les mêmes notes à chaque démarrage.
let graine = 42;
const hasard = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);
const notes = [];
let prochainIdNote = 1;
for (const u of utilisateurs.filter((u) => u.role === "etudiant")) {
  for (const m of matieres) {
    if (hasard() < 0.8) {
      notes.push({
        id: prochainIdNote++, etudiantId: u.id, matiereId: m.id,
        valeur: Math.round((6 + hasard() * 13) * 2) / 2,
        commentaire: "", publieeLe: new Date(Date.UTC(2026, 9, 1 + Math.floor(hasard() * 40), 9)).toISOString(),
      });
    }
  }
}

// ---------- Jetons (format JWT, signé HMAC-SHA256) ----------
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
function signer(utilisateur) {
  const entete = b64({ alg: "HS256", typ: "JWT" });
  const charge = b64({ sub: utilisateur.id, role: utilisateur.role, exp: Math.floor(Date.now() / 1000) + DUREE_JETON });
  const sig = crypto.createHmac("sha256", SECRET).update(`${entete}.${charge}`).digest("base64url");
  return `${entete}.${charge}.${sig}`;
}
function lireJeton(jeton) {
  const [entete, charge, sig] = String(jeton || "").split(".");
  if (!entete || !charge || !sig) return null;
  const attendu = crypto.createHmac("sha256", SECRET).update(`${entete}.${charge}`).digest("base64url");
  if (sig.length !== attendu.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(attendu))) return null;
  let donnees;
  try { donnees = JSON.parse(Buffer.from(charge, "base64url").toString()); } catch { return null; }
  if (!donnees.exp || donnees.exp < Date.now() / 1000) return null;
  return utilisateurs.find((u) => u.id === donnees.sub) || null;
}

// ---------- Outils ----------
const publicUtilisateur = ({ mdp, ...u }) => u;
const erreur = (res, code, nom, message, extra = {}) => res.status(code).json({ erreur: nom, message, ...extra });

function authentifier(req, res, next) {
  const [type, jeton] = (req.get("Authorization") || "").split(" ");
  const u = type === "Bearer" ? lireJeton(jeton) : null;
  if (!u) return erreur(res, 401, "non_authentifie", "Jeton absent, invalide ou expiré.");
  req.utilisateur = u;
  next();
}
function enseignantSeulement(req, res, next) {
  if (req.utilisateur.role !== "enseignant") return erreur(res, 403, "interdit", "Réservé aux enseignants.");
  next();
}
function validerNote(corps, partiel) {
  const champs = {};
  const { etudiantId, matiereId, valeur, commentaire } = corps || {};
  if (!partiel || valeur !== undefined) {
    if (typeof valeur !== "number" || !Number.isFinite(valeur) || valeur < 0 || valeur > 20
        || Math.round(valeur * 100) !== valeur * 100) champs.valeur = "nombre entre 0 et 20, deux décimales au plus";
  }
  if (commentaire !== undefined && (typeof commentaire !== "string" || commentaire.length > 500)) {
    champs.commentaire = "texte de 500 caractères au plus";
  }
  if (!partiel) {
    if (!utilisateurs.some((u) => u.id === etudiantId && u.role === "etudiant")) champs.etudiantId = "étudiant inconnu";
    if (!matieres.some((m) => m.id === matiereId)) champs.matiereId = "matière inconnue";
  }
  return champs;
}

// ---------- Temps réel (SSE) ----------
const abonnes = new Set();
function diffuser(note) {
  for (const a of abonnes) {
    if (a.utilisateur.role === "enseignant" || a.utilisateur.id === note.etudiantId) {
      a.res.write(`event: note.publiee\ndata: ${JSON.stringify(note)}\n\n`);
    }
  }
}

// ---------- Middlewares généraux ----------
app.use(express.json({ limit: "10kb" }));
app.use((req, res, next) => {
  // CORS : autorise le front des étudiants servi sur un autre port en développement.
  const origine = req.get("Origin");
  if (origine && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origine)) {
    res.set("Access-Control-Allow-Origin", origine);
    res.set("Vary", "Origin");
    res.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.set("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
  }
  if (req.method === "OPTIONS") return res.status(204).end();
  next();
});
app.use((req, res, next) => {
  console.log(new Date().toISOString(), req.method, req.originalUrl);
  next();
});

// ---------- Routes ----------
app.post("/api/auth/connexion", (req, res) => {
  const { email, motDePasse } = req.body || {};
  const u = utilisateurs.find((x) => x.email === email);
  if (!u || typeof motDePasse !== "string" || !verifier(motDePasse, u.mdp)) {
    return erreur(res, 401, "non_authentifie", "E-mail ou mot de passe incorrect.");
  }
  res.json({ jeton: signer(u), utilisateur: publicUtilisateur(u) });
});

app.get("/api/moi", authentifier, (req, res) => res.json(publicUtilisateur(req.utilisateur)));

app.get("/api/matieres", authentifier, (req, res) => res.json(matieres));

app.get("/api/notes", authentifier, (req, res) => {
  let liste = notes;
  if (req.utilisateur.role === "etudiant") {
    liste = liste.filter((n) => n.etudiantId === req.utilisateur.id); // filtres ignorés
  } else {
    if (req.query.matiere) liste = liste.filter((n) => n.matiereId === Number(req.query.matiere));
    if (req.query.etudiant) liste = liste.filter((n) => n.etudiantId === Number(req.query.etudiant));
  }
  res.json(liste);
});

app.get("/api/notes/:id", authentifier, (req, res) => {
  const n = notes.find((x) => x.id === Number(req.params.id));
  if (!n || (req.utilisateur.role === "etudiant" && n.etudiantId !== req.utilisateur.id)) {
    return erreur(res, 404, "introuvable", "Note introuvable.");
  }
  res.json(n);
});

app.post("/api/notes", authentifier, enseignantSeulement, (req, res) => {
  const champs = validerNote(req.body, false);
  if (Object.keys(champs).length) return erreur(res, 400, "validation", "Données invalides.", { champs });
  const { etudiantId, matiereId, valeur, commentaire = "" } = req.body;
  const n = { id: prochainIdNote++, etudiantId, matiereId, valeur, commentaire, publieeLe: new Date().toISOString() };
  notes.push(n);
  diffuser(n);
  res.status(201).location(`/api/notes/${n.id}`).json(n);
});

app.patch("/api/notes/:id", authentifier, enseignantSeulement, (req, res) => {
  const n = notes.find((x) => x.id === Number(req.params.id));
  if (!n) return erreur(res, 404, "introuvable", "Note introuvable.");
  const champs = validerNote(req.body, true);
  if (Object.keys(champs).length) return erreur(res, 400, "validation", "Données invalides.", { champs });
  if (req.body.valeur !== undefined) n.valeur = req.body.valeur;       // seuls ces deux champs
  if (req.body.commentaire !== undefined) n.commentaire = req.body.commentaire; // sont modifiables
  res.json(n);
});

app.delete("/api/notes/:id", authentifier, enseignantSeulement, (req, res) => {
  const i = notes.findIndex((x) => x.id === Number(req.params.id));
  if (i === -1) return erreur(res, 404, "introuvable", "Note introuvable.");
  notes.splice(i, 1);
  res.status(204).end();
});

app.get("/api/etudiants", authentifier, enseignantSeulement, (req, res) => {
  res.json(utilisateurs.filter((u) => u.role === "etudiant").map(publicUtilisateur));
});

app.get("/api/etudiants/:id/moyenne", authentifier, (req, res) => {
  const id = Number(req.params.id);
  const etu = utilisateurs.find((u) => u.id === id && u.role === "etudiant");
  if (!etu || (req.utilisateur.role === "etudiant" && req.utilisateur.id !== id)) {
    return erreur(res, 404, "introuvable", "Étudiant introuvable.");
  }
  const siennes = notes.filter((n) => n.etudiantId === id);
  let somme = 0, coefs = 0;
  for (const n of siennes) {
    const c = matieres.find((m) => m.id === n.matiereId).coefficient;
    somme += n.valeur * c; coefs += c;
  }
  const moyenne = coefs ? Math.round((somme / coefs) * 100) / 100 : null;
  res.json({ moyenne, admis: moyenne !== null && moyenne >= 10 });
});

app.get("/api/flux", (req, res) => {
  // Le navigateur ne peut pas ajouter d'en-tête à EventSource : le jeton passe dans l'URL (voir séance 5).
  const u = lireJeton(req.query.jeton);
  if (!u) return erreur(res, 401, "non_authentifie", "Jeton absent, invalide ou expiré.");
  res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
  res.flushHeaders();
  res.write(": connecté\n\n");
  const abonne = { utilisateur: u, res };
  abonnes.add(abonne);
  const battement = setInterval(() => res.write(": ping\n\n"), 25000);
  req.on("close", () => { clearInterval(battement); abonnes.delete(abonne); });
});

// Site des étudiants servi depuis ./public (facultatif).
const ici = path.dirname(fileURLToPath(import.meta.url));
app.use(express.static(path.join(ici, "public")));

app.use("/api", (req, res) => erreur(res, 404, "introuvable", "Route inconnue."));
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") return erreur(res, 400, "validation", "JSON mal formé.");
  console.error(err);
  erreur(res, 500, "erreur_serveur", "Erreur interne.");
});

app.listen(PORT, () => console.log(`API Mes notes sur http://localhost:${PORT}`));
