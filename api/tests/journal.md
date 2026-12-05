# Journal des tests — Séance 2
Les comptes de test utilisés viennent du README de l'API fournie (adresses en fst.mr).
## Étape 0 — Serveurs de test
- POST httpbin /anything : curl passe en POST car -d envoie un corps ; Content-Type par défaut application/x-www-form-urlencoded, corps dans `form`.
- /status/418 : code 418 « teapot ».
- expired.badssl.com : curl refuse (certificat expiré), code de sortie 35.

## Étape 1 — Connexion
- Bons identifiants : 200, corps avec `jeton` et `utilisateur`.
- Mauvais mot de passe et e-mail inexistant : 401, même message (pas d'énumération d'utilisateurs).

## Étape 2 — Lecture en étudiant (etudiant1, id 3)
- /api/moi, /api/matieres, /api/notes, /api/notes/1, /api/etudiants/3/moyenne : 200 pour tous.
- Moyenne 12.72 = (13×3 + 11×3 + 13×2 + 16.5×1) / 9 (pondérée, RES sans note exclue).

## Étape 3 — Tentatives de triche
| Attaque | Code | Défense |
|---|---|---|
| GET /api/notes?etudiant=4 | 200 | filtre ignoré, seules mes notes renvoyées |
| GET /api/notes/10 | 404 | oui |
| POST note de 20 pour soi | 403 | oui |
| Sans jeton | 401 | oui |
| Jeton tronqué | 401 | oui |
| Jeton falsifié (rôle enseignant) | 401 | oui, la signature ne correspond plus |
