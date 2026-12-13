#!/usr/bin/env bash

B="http://localhost:3000"

T=$(curl -s -X POST "$B/api/auth/connexion" -H "Content-Type: application/json" -d '{"email":"prof@fst.mr","motDePasse":"Prof2026!"}' | node -pe "JSON.parse(require('fs').readFileSync(0)).jeton")

#1.
id_etudiant=$(curl -s -X POST "$B/api/auth/connexion" -H "Content-Type: application/json" -d '{"email":"etudiant1@fst.mr","motDePasse":"Etu2026!"}' | node -pe "JSON.parse(require('fs').readFileSync(0)).utilisateur.id")

code_obtenu=$(curl -s -o /dev/null -w "%{http_code}"  -X POST "$B/api/notes" -H "Authorization: Bearer $T" -H "Content-Type: application/json" -d '{"etudiantId":'"$id_etudiant"',"matiereId":1,"valeur":15,"commentaire":"Bien"}')

echo "Code attendu: 201 | Code obtenu: $code_obtenu"

#2

#PATCH

code_obtenu=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH "$B/api/notes/82" -H "Authorization: Bearer $T" -H "Content-Type: application/json" -d '{"valeur":18,"commentaire":"Assez bien"}')

echo "Code attendu: 200 | Code obtenu: $code_obtenu"

#DELETE

code_obtenu=$(curl -s -o /dev/null -w "%{http_code}" -X DELETE "$B/api/notes/82" -H "Authorization: Bearer $T")
echo "Code attendu: 204 | Code obtenu: $code_obtenu"

#3

#Ajout de note 25

code_obtenu=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$B/api/notes" -H "Authorization: Bearer $T" -H "Content-Type: application/json" -d '{"etudiantId":3,"matiereId":1,"valeur":25,"commentaire":"Excelent"}')
echo "Code attendu: 201 | Code obtenu: $code_obtenu"

#Ajout de note 15

code_obtenu=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$B/api/notes" -H "Authorization: Bearer $T" -H "Content-Type: application/json" -d '{"etudiantId":3,"matiereId":1,"valeur":15,"commentaire":"Bien"}')
echo "Code attendu: 201 | Code obtenu: $code_obtenu"

#JSON mal formé

code_obtenu=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$B/api/notes" -H "Authorization: Bearer $T" -H "Content-Type: application/json" -d '{"etudiantId":3,"matiereId":1,"valeu":15,"comm":"Bien"}')
echo "Code attendu: 400 | Code obtenu: $code_obtenu"

#4

#Premier requête

code_obtenu=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$B/api/notes" -H "Authorization: Bearer $T" -H "Content-Type: application/json" -d '{"etudiantId":3,"matiereId":2,"valeur":14,"commentaire":"Bien"}')
echo "Code attendu: 201 | Code obtenu: $code_obtenu"

#deuxième requête

code_obtenu=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$B/api/notes" -H "Authorization: Bearer $T" -H "Content-Type: application/json" -d '{"etudiantId":3,"matiereId":2,"valeur":14,"commentaire":"Bien"}')
echo "Code attendu: 201 | Code obtenu: $code_obtenu"

#5

code_obtenu=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH "$B/api/notes/1" -H "Authorization: Bearer $T" -H "Content-Type: application/json" -d '{"valeur": 12,"etudiantId":9}')
echo "Code attendu: 200 | Code obtenu: $code_obtenu"

# ===== API Java (port 8080) =====
B2=http://localhost:8080

# verifier "description" code_attendu arguments_curl...
verifier() {
  local nom="$1" attendu="$2" obtenu
  shift 2
  obtenu=$(curl -s -o /dev/null -w "%{http_code}" "$@")
  if [ "$obtenu" = "$attendu" ]; then r="OK"; else r="ECHEC"; fi
  echo "$r  attendu=$attendu obtenu=$obtenu  $nom"
}

verifier "GET matieres"              200 "$B2/api/matieres"
verifier "GET notes etudiant=3"      200 "$B2/api/notes?etudiant=3"
verifier "GET notes etudiant=abc"    400 "$B2/api/notes?etudiant=abc"
verifier "injection OR 1=1"          400 --get "$B2/api/notes" --data-urlencode "etudiant=3 OR 1=1"
verifier "injection UNION"           400 --get "$B2/api/notes" --data-urlencode "etudiant=0 UNION SELECT 1,2,3,4,CURRENT_USER"
verifier "GET releve etudiant=3"     200 "$B2/releve?etudiant=3"
verifier "acces direct a la JSP"     404 "$B2/WEB-INF/releve.jsp"
verifier "POST note = 25"            400 -d "etudiant=3&matiereId=1&valeur=25" "$B2/releve"
verifier "POST note correcte"        302 -d "etudiant=3&matiereId=1&valeur=15" "$B2/releve"

# ===== API Spring (port 8081) =====
echo "===== API Spring ====="
B3=http://localhost:8081
J="Content-Type: application/json"

verifier "GET matieres"            200 "$B3/api/matieres"
verifier "GET notes etudiant=3"    200 "$B3/api/notes?etudiant=3"
verifier "GET moyenne etudiant=3"  200 "$B3/api/etudiants/3/moyenne"
verifier "GET notes etudiant=abc"  400 "$B3/api/notes?etudiant=abc"
verifier "injection OR 1=1"        400 --get "$B3/api/notes" --data-urlencode "etudiant=3 OR 1=1"

entetes=$(curl -s -D - -o /dev/null -X POST "$B3/api/notes" -H "$J" -d '{"etudiantId":4,"matiereId":2,"valeur":14.5,"commentaire":"Bien"}')
code=$(echo "$entetes" | awk 'NR==1{print $2}')
ID=$(echo "$entetes" | tr -d '\r' | awk 'tolower($1)=="location:"{print $2}' | awk -F/ '{print $NF}')
if [ "$code" = "201" ]; then r="OK"; else r="ECHEC"; fi
echo "$r  attendu=201 obtenu=$code  POST note correcte"

verifier "POST note = 25"          400 -X POST "$B3/api/notes" -H "$J" -d '{"etudiantId":4,"matiereId":1,"valeur":25}'
verifier "POST JSON mal forme"     400 -X POST "$B3/api/notes" -H "$J" -d '{"etudiantId":4,'
verifier "PATCH note"              200 -X PATCH "$B3/api/notes/$ID" -H "$J" -d '{"valeur":16}'
verifier "DELETE note"             204 -X DELETE "$B3/api/notes/$ID"
verifier "second DELETE"           404 -X DELETE "$B3/api/notes/$ID"
