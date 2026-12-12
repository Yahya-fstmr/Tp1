# API « Mes notes » fournie (bloc 1, séances 1 à 5)

API de référence qui respecte le contrat d'API du document de cadrage. Les binômes la consomment
pendant le bloc 1, puis la remplacent par la leur aux séances 6 à 9.

## Lancer

```sh
npm install
npm start          # http://localhost:3000
```

Node.js 20 ou plus récent. Une seule dépendance : Express 5. Les données sont en mémoire :
elles reviennent à l'état initial à chaque redémarrage (pratique pour les TP).

Variables facultatives : `PORT` (défaut 3000) et `SECRET` (clé de signature des jetons ; sans elle,
une clé aléatoire est tirée au démarrage et les anciens jetons deviennent invalides).

## Comptes de démonstration

| Rôle | E-mail | Mot de passe |
| --- | --- | --- |
| Enseignant | `prof@fst.mr`, `prof2@fst.mr` | `Prof2026!` |
| Étudiant | `etudiant1@fst.mr` à `etudiant20@fst.mr` | `Etu2026!` |

5 matières, environ 80 notes, toujours les mêmes au démarrage.

## Essai rapide

```sh
curl -s -X POST http://localhost:3000/api/auth/connexion \
  -H "Content-Type: application/json" \
  -d '{"email":"etudiant1@fst.mr","motDePasse":"Etu2026!"}'
# → {"jeton":"eyJ...","utilisateur":{...}}

curl -s http://localhost:3000/api/notes -H "Authorization: Bearer <jeton>"
```

## Servir le site des étudiants

Ce qui est placé dans `public/` est servi à la racine (http://localhost:3000/). Les étudiants
peuvent aussi servir leur site sur un autre port (Live Server, port 5500) : les requêtes venant
de `localhost` sont autorisées par CORS.

## Ce qui est volontairement laissé tel quel

- Le champ `commentaire` est renvoyé tel qu'il a été saisi, sans échappement : c'est au front de
  l'afficher avec `textContent` (TP de la séance 4, XSS).
- Le flux `GET /api/flux` reçoit le jeton dans l'URL, car `EventSource` ne permet pas d'en-tête :
  la faiblesse est discutée en séance 5.
