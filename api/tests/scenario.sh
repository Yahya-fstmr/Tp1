#!/usr/bin/env bash

B="http://localhost:3000"

T=$(curl -s -X POST "$B/api/auth/connexion" -H "Content-Type: application/json" -d '{"email":"prof@fst.mr","motDePasse":"Prof2026!"}' | node -pe "JSON.parse(require('fs').readFileSync(0)).jeton")

#1.
id_etudiant=$(curl -i -X POST "$B/api/auth/connexion" -H "Content-Type: application/json" -d '{"email":"etudiant1@fst.mr","motDePasse":"Etu2026!"}') | node -pe "JSON.parse(require('fs').readFileSync(0)).utilisateur.id")

code_obtenu=$(curl -s -o /dev/null -w "%{http_code}"  -X POST "$B/api/notes" -H "Authorization: Bearer $T" -H "Content-Type: application/json" -d '{"etudiantId":id_etudiant,"matiereId":1,"valeur":15,"commentaire":"Bien"}')

echo "Code attendu: 201 | Code obtenu: $code_obtenu"

#2

#PATCH

code_obtenu=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH "$B/api/notes/82" -H "Authorization: Bearer $T" -H "Content-Type: application/json" -d '{"valeur":18,"commentaire":"Assez bien"}'

echo "Code attendu: 200 | Code obtenu: $code_obtenu"

#DELETE

code_obtenu=$(curl -s -o /dev/null -w "%{http_code}" -X DELETE "$B/api/notes/82" -H "Authorization: Bearer $T"
echo "Code attendu: 204 | Code obtenu: $code_obtenu"

#3

#Ajout de note 25

code_obtenu=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$B/api/notes" -H "Authorization: Bearer $T" -H "Content-Type: application/json" -d '{"etudiantId":3,"matiereId":1,"valeur":25,"commentaire":"Excelent"}'
echo "Code attendu: 201 | Code obtenu: $code_obtenu"

#Ajout de note 15

code_obtenu=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$B/api/notes" -H "Authorization: Bearer $T" -H "Content-Type: application/json" -d '{"etudiantId":3,"matiereId":1,"valeur":15,"commentaire":"Bien"}'
echo "Code attendu: 201 | Code obtenu: $code_obtenu"

#JSON mal formé

code_obtenu=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$B/api/notes" -H "Authorization: Bearer $T" -H "Content-Type: application/json" -d '{"etudiantId":3,"matiereId":1,"valeu":15,"comm":"Bien"}'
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