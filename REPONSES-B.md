# Réponses — Partie B

## 1. Requête et réponse HTTP

Requête envoyée par la page pour accepter la réclamation 1 avec la note 11 :

    PUT /api/decisions/1 HTTP/1.1
    Host: localhost:8080
    Content-Type: application/json

    {"statut":"acceptee","reponse":"Exercice 3 recompté.","nouvelleValeur":11}

Réponse :

    HTTP/1.1 200 OK
    Content-Type: application/json;charset=utf-8

    {"id":1,"statut":"acceptee","reponse":"Exercice 3 recompté.","noteId":2,"valeurNote":11.00}

## 2. Pourquoi PUT ? Idempotence

La décision remplace l'état d'une ressource dont le client connaît l'URL
(/api/decisions/1) : c'est la sémantique de PUT. L'idempotence de la séance 2
porte sur l'effet sur le serveur : répéter la même requête laisse le serveur
dans le même état qu'après le premier appel. La seconde décision renvoie 409
mais ne modifie rien : l'état final est identique, donc la route reste
idempotente. Seul le code de réponse diffère (200 puis 409), ce qui ne remet
pas en cause l'idempotence.

## 3. Transaction

Sans transaction, si une erreur survient entre les deux UPDATE, la réclamation
serait marquée « acceptée » alors que la note n'a pas changé : base
incohérente. Avec setAutoCommit(false), commit() et rollback(), les deux
modifications réussissent ensemble ou échouent ensemble.

Si deux enseignants décident en même temps, tous deux liraient le statut
« ouverte » et les deux décisions passeraient ; la dernière écraserait la
première (mise à jour perdue). Avec SELECT ... FOR UPDATE, la ligne est
verrouillée : la seconde transaction attend, relit le statut déjà traité et
reçoit 409.

## 4. Une seule requête avec jointures

Une requête, c'est un seul aller-retour vers la base, au lieu d'une requête par
réclamation pour la note puis une autre pour la matière (problème N+1, soit
1 + 2N requêtes). Les données sont lues dans un état cohérent et la base
optimise les jointures mieux que du code Java.

## 5. Réclamation piégée

La victime est l'enseignant : c'est lui qui ouvre la page, et le script de
l'étudiant 4 s'exécuterait dans son navigateur, sur la même origine que l'API,
avec ses droits. Avec innerHTML, l'auteur aurait pu voler un cookie ou un
jeton, envoyer des PUT au nom de l'enseignant (accepter toutes les
réclamations, modifier des notes) ou modifier la page. Ma page utilise
textContent : la balise s'affiche comme du texte et rien ne s'exécute.

## 6. Prévenir l'étudiant d'une décision

Le polling est simple mais gaspille des requêtes et retarde l'information.
SSE convient le mieux : le flux est à sens unique (serveur vers navigateur),
fonctionne sur HTTP et se reconnecte automatiquement. WebSocket, bidirectionnel,
est inutile ici. Le choix du destinataire se fait côté serveur : la décision
connaît l'etudiantId de la réclamation, et le serveur garde un registre des
connexions ouvertes par étudiant. Cet étudiant doit être identifié par une
session authentifiée et non par un paramètre d'URL modifiable.
