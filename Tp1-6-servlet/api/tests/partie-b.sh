#!/bin/bash
D=http://localhost:8080/api/decisions
H='Content-Type: application/json'

# t "description" code_attendu METHODE url [corps]
t() {
  if [ -n "$5" ]; then
    obtenu=$(curl -s -o /tmp/rep.txt -w "%{http_code}" -X "$3" "$4" -H "$H" -d "$5")
  else
    obtenu=$(curl -s -o /tmp/rep.txt -w "%{http_code}" -X "$3" "$4")
  fi
  if [ "$obtenu" = "$2" ]; then etat="OK  "; else etat="ECHEC"; fi
  echo "$etat attendu=$2 obtenu=$obtenu  $1"
}

t "Liste des réclamations ouvertes"          200 GET $D
t "Identifiant non numérique"                400 PUT $D/abc '{"statut":"acceptee","reponse":"ok"}'
t "Réclamation inconnue"                     404 PUT $D/999999 '{"statut":"acceptee","reponse":"ok"}'
t "JSON mal formé"                           400 PUT $D/2 '{"statut":'
t "Statut inconnu"                           400 PUT $D/2 '{"statut":"peut-etre","reponse":"ok"}'
t "Réponse vide"                             400 PUT $D/2 '{"statut":"acceptee","reponse":"   "}'
t "Nouvelle valeur pour un refus"            400 PUT $D/2 '{"statut":"refusee","reponse":"non","nouvelleValeur":12}'
t "Nouvelle valeur 25"                       400 PUT $D/2 '{"statut":"acceptee","reponse":"ok","nouvelleValeur":25}'
t "Acceptation avec nouvelle valeur 11"      200 PUT $D/1 '{"statut":"acceptee","reponse":"Exercice 3 recompté.","nouvelleValeur":11}'
t "Seconde décision, même réclamation"       409 PUT $D/1 '{"statut":"refusee","reponse":"trop tard"}'

echo "--- Note de l'étudiant 3 (doit valoir 11)"
curl -s "http://localhost:8080/api/notes?etudiant=3"
echo
