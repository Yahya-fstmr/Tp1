# Registre des failles

Application : « Mes notes » - gestion des notes des étudiants.

## Acteurs 

**Légitimes**
- Étudiant : consulte ses propres notes et sa moyenne.
- Enseignant : saisit et modifie les notes de ses matières.
- Administrateur : gère les comptes et le serveur.

**Attaquants potentiels**
- Étudiant : veut modifier sa note ou lire celle des autres (il a un compte légitime).
- Attaquant externe : cherche à voler des comptes, surtout ceux des enseignants.
- Attaquant sur le réseau : sur un Wi-Fi public, il écoute ou redirige le trafic.

## Bien à protéger (du plus au moins sensible)


1. **Mots de passe et comptes enseignants/administrateur** : celui qui les contrôle peut modifier. C'est la porte d'entrée vers les autres biens.
2. **Intégrité** : une note modifiée à tort fausse un résultat officiel.
3. **Confidentialité des notes et des données personnelles** : atteinte à la vie privée des étudiants.
4. **Disponibilité du service** : gênante surtout à la publication des résultats, mais temporaire et sans modification des données.

## Points d'entrée


- Page de connexion (identifiant et mot de passe).
- Formulaire de saisie des notes (espace enseignant).
- L'API ('/api/...') et ses paramètres, appelable directement sans passer par les pages.
- Le réseau : Wi-Fi public, DNS.
- Les dépendances npm (chaine d'approvisionnement) : 'npm install' télécharge et exécute du code tiers.
- La base de données, si elle est exposée sur Internet.

## Scénarios d'attaque


1. **Un étudiant essaie de modifier sa propre note en envoyant directement une requête à l'API de saisie, sans passer par l'espace enseignant.**
*Pourquoi :* c'est la menace la plus réaliste, car l'étudiant a un motif et un compte légitime. Elle vise l'intégrité des notes via l'API. Elle montre que cacher un bouton ne protège rien : le serveur doit vérifier les droits à chaque requête.
2. **Un attaquant essaie de voler le mot de passe d'un enseignant en lui envoyant un faux e-mail « Votre note a été modifiée » avec un lien vers un faux site de connexion.**
*Pourquoi :* il vise le bien n° 1 (les comptes), qui ouvre la porte à tout le reste. Il n'exige aucune faille technique : il trompe l'humain, maillon souvent le plus faible. Il rejoint l'exercice 2 du TD (liens piégés).
3. **Un attaquant connecté au même Wi-Fi qu'un étudiant, dans un café, essaie d'intercepter sa connexion en falsifiant les réponses DNS pour le rediriger vers un faux serveur.**
*Pourquoi :* il couvre un point d'entrée différent, le réseau, et non l'application elle-même. Il s'appuie sur ce qu'on a vu avec badssl (certificat invalide) et justifie l'usage du HTTPS.

## Synthèse 

| Scénario | Bien visé | Point d'entrée |
|---|---|---|
| 1 | Intégrité des notes | API |
| 2 | Comptes et mots de passe | Connexion, e-mail |
| 3 | Confidentialité de la session | Réseau, DNS |

## Ce que l'API fournie refuse

![](assets/1.png)

GET /api/notes?etudiant=4 → 200. L'API ignore le filtre et renvoie uniquement mes 4 notes (toutes etudiantId 3) : la réponse a la même taille (427 octets) et le même ETag que /api/notes. L'API se défend bien : aucune donnée d'un autre étudiant n'est visible.


![](assets/2.png)


GET /api/notes/10 → 404 « Note introuvable ». L'API se défend, et ne confirme même pas l'existence de la note d'un autre étudiant (on n'a pas un 403 qui révélerait qu'elle existe).


![](assets/3.png)


POST /api/notes avec {"etudiantId":3,"matiereId":1,"valeur":20} → 403 « Réservé aux enseignants ». L'API se défend : l'écriture de notes est protégée par le rôle.


![](assets/4.png)

![](assets/5.png)



sans jeton, puis avec un jeton tronqué de 5 caractères → 401 « Jeton absent, invalide ou expiré » dans les deux cas. Le même message est renvoyé, ce qui ne donne aucune indication à un attaquant. 


![](assets/6.png)

![](assets/7.png)



la charge du jeton décodée est {"sub":3,"role":"etudiant","exp":1796439842}. J'ai remplacé etudiant par enseignant, ré-encodé en Base64URL et gardé l'en-tête et la signature d'origine. L'appel à /api/etudiants renvoie 401. Pourquoi l'API refuse ce jeton, et rôle de la troisième partie ? La troisième partie est la signature : un HMAC calculé avec la clé secrète du serveur sur « en-tête.charge ». À chaque requête, le serveur recalcule la signature à partir de la charge reçue et la compare à celle du jeton. Comme j'ai modifié la charge, la signature attendue est différente de celle que j'ai gardée. Sans la clé secrète, je ne peux pas produire une signature valide. Remarque : la charge d'un JWT est seulement encodée, pas chiffrée, donc lisible par tous ; on n'y met aucune donnée secrète.



## Validation

- Le navigateur bloque une note de 25 grâce à `max="20"` (message « La valeur doit être inférieure ou égale à 20 »).
- Après suppression de l'attribut `max` dans l'inspecteur, le navigateur accepte et envoie 25.
- Avec curl (compte enseignant), `POST /api/notes` avec `valeur: 25` renvoie **400** : c'est l'API qui refuse vraiment, en indiquant le champ fautif.

Conclusion : la validation HTML5 améliore l'expérience mais ne protège pas. Toute règle doit être revérifiée côté serveur.

## XSS

- **Charge utilisée** : `<img src=x onerror="alert('Jeton volé : ' + sessionStorage.getItem('jeton'))">`, publiée comme commentaire par un compte enseignant pour etudiant1 (note n° 84).
- **Victime** : l'étudiant qui lit ses notes (etudiant1), car le script s'exécute dans son navigateur.
- **Ce qui a été volé** : son jeton JWT, lu dans `sessionStorage` (identité valable environ une heure).
- **Cause** : `notes.js` insérait le champ `commentaire`, renvoyé tel quel par l'API, avec `innerHTML` (commit vulnérable : `ab7762b`).
- **Correction** : construction de chaque carte avec `createElement` et `textContent`, plus aucun `innerHTML` avec une donnée de l'API (commit qui corrige : `39082cb`).
- **Protection** : à l'affichage (échappement), pas dans l'API ; compléments possibles : en-tête `Content-Security-Policy` et limite de longueur côté serveur.