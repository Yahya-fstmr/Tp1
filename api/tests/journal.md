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

## TP 6

### Étape 0

- Car le projet est une application web
- Parce que jakarta.servlet-api est nécessaire et elle est déjà fournie par le serveur au moment de l'exécution, et les deux dépendances JSTL sont disponible pour compilé et éxecuter l'application qui 'est de scope compile.jakarta.servlet-api est fouurniré par le serveur Jetty et les deux autres bibliothèques sont fouurnirés par l'application web.

### Étape 1

- La règle une note inférieure à 10 est insuffisante est placée dans le fichier modele-notes.js et le texte (insuffisant) est placé dans le fichier vue-notes.js.Ils sont aux endroits différents car le première est liè au fonctionnement ou logique et le deuxième à l'affichage.

### Étape 2

1.Non, Le tri est fait par l'API : grâce au jeton, elle sait qui écoute chaque flux et n'envoie la note qu'à l'étudiant concerné. Votre front ne filtre rien, il ajoute tout ce qu'il reçoit.C'est pour la confidentialité.

2.Le Content-Type est text/event-stream.

La requête ne se termine pas parce que le serveur garde volontairement la réponse ouverte et y écrit un événement à chaque nouvelle note.

Un polling toutes les 5 secondes pendant une heure ferait 3600 / 5 = 720 requêtes par étudiant, contre une seule connexion avec SSE (s'il n'y a pas de coupure).

3.À l'arrêt, onerror affiche « Connexion au direct perdue, nouvelle tentative… ». Le navigateur se reconnecte tout seul après quelques secondes, et réessaie tant que le serveur est injoignable. À la relance, la connexion se rétablit, onopen efface le message, et aucun rechargement n'est nécessaire.

### Étape 4

C'est le conteneur de servlets, ici Jetty. Au démarrage, il analyse les classes de l'application, repère l'annotation @WebListener, crée lui-même l'objet Base, puis appelle contextInitialized, avant de traiter la moindre requête. C'est l'inversion de contrôle : vous écrivez la méthode, et le conteneur décide quand l'appeler.

Sans DB_CLOSE_DELAY=-1 ?

Une base H2 en mémoire est détruite dès que la dernière connexion se ferme. Ici, le try ferme la connexion à la fin de contextInitialized : les tables et les données disparaîtraient aussitôt, même si [Base] prête s'affiche.

La connexion suivante ouvrirait une base vide, et un SELECT sur matiere échouerait avec une erreur de type « Table "MATIERE" not found ».

Avec DB_CLOSE_DELAY=-1, la base reste en mémoire jusqu'à l'arrêt de la JVM.

### Étape 5

1. Qu'est-ce qui manque pour respecter le contrat ?

Le champ code : l'API fournie renvoie par exemple {"id":1,"code":"WEB","intitule":…,"coefficient":3}. Il n'est pas dans votre table matiere.
La vérification du jeton : votre route répond à n'importe qui, alors que l'API fournie s'appelle avec Authorization: Bearer … (sans jeton valide, on attend un 401).

2. Quand s'affiche init() ?

À la première requête vers /api/matieres, pas au démarrage de Jetty (comportement par défaut, sans loadOnStartup).

3. 100 requêtes en même temps

Il existe un seul objet MatieresServlet.
Les requêtes sont traitées par plusieurs threads du pool de Jetty. Leur nombre varie d'une exécution à l'autre et n'est pas forcément 100. Votre code actuel ne l'affiche pas.
Le dernier nombre n'est pas fiable. compteur++ fait trois opérations (lire, ajouter, écrire) : deux threads peuvent lire la même valeur et une augmentation est perdue. Même si vous obtenez le bon total, ce n'est pas garanti.
Ranger l'utilisateur connecté dans un attribut serait une grave faille : tous les threads partagent cet attribut. La requête d'Ali pourrait être écrasée par celle de Sara, et Ali verrait les notes de Sara. Ces données doivent rester dans des variables locales de doGet ou dans la requête.

4. À l'arrêt avec Ctrl + C

C'est destroy() qui s'affiche, si la servlet a été initialisée par au moins une requête.

### Étape 6

1. Avec abc, que révèle le message d'erreur ?

Il révèle la requête SQL complète, donc le nom de la table (note), les noms des colonnes et l'endroit exact où le paramètre est inséré. Son format et son code d'erreur montrent aussi que la base est H2, avec sa version. L'attaquant sait alors que l'injection est possible et peut adapter son attaque. Il faut renvoyer un message générique au client et garder le détail dans les journaux.

2. Avec 3 OR 1=1

La requête réellement exécutée est :

SELECT id, etudiant_id, matiere_id, valeur, commentaire FROM note
WHERE etudiant_id = 3 OR 1=1

1=1 est toujours vrai, la condition WHERE est donc vraie pour toutes les lignes. La réponse contient les 5 notes, y compris celles des étudiants 4 et 5 : c'est une atteinte à la confidentialité.

3. Avec UNION

Le champ commentaire contient SA, l'utilisateur connecté à la base, qui est ici son administrateur.

Un UNION permet d'ajouter aux résultats le contenu d'autres requêtes. L'attaquant pourrait ainsi lire :

la liste des tables et des colonnes (INFORMATION_SCHEMA) ;
le contenu des autres tables, par exemple des comptes ou des mots de passe hachés s'il y en avait ;
la version de la base ;
avec les droits d'administrateur, certains fichiers du serveur grâce aux fonctions de H2.

La correction est un PreparedStatement avec un paramètre ?, complété par une vérification des droits : un étudiant ne doit pouvoir demander que ses propres notes.

4.Pourquoi la valeur passée par setInt ne peut-elle jamais devenir du SQL ?

Parce que la requête et la valeur sont traitées séparément. La base analyse d'abord la requête avec son ?, ce qui fixe sa structure. La valeur est fournie ensuite comme une simple donnée de type entier, jamais analysée comme du code. En plus, setInt n'accepte qu'un int : 3 OR 1=1 est rejeté dès Integer.parseInt, avec un 400.

NoteDao est un attribut de la servlet, comme compteur : est-ce dangereux ?

Non. L'unique objet NoteDao est bien partagé entre tous les threads, mais il n'a aucun attribut modifiable. La connexion, la requête et les résultats sont des variables locales, propres à chaque appel. compteur était dangereux parce que plusieurs threads modifiaient la même valeur sans synchronisation.

Ce qui pose problème, ce n'est donc pas le partage en lui-même, mais le partage d'un état modifiable.

### Étape 7

1. F5 après un ajout

Non, le navigateur ne propose pas de renvoyer le formulaire : grâce à sendRedirect, la dernière requête est un GET, et F5 ne fait que relire la page.

Sans la redirection, F5 rejouerait le POST après une demande de confirmation. En acceptant, la note serait ajoutée une deuxième fois.

2. Accès à /WEB-INF/releve.jsp

Vous obtenez un 404. Le conteneur interdit l'accès direct à WEB-INF. On y place les vues pour obliger à passer par la servlet, qui contrôle la requête et prépare les données. Le forward, interne au serveur, reste autorisé.

3. Commentaire avec <img src=x onerror="alert('XSS')">

Avec ${n.commentaire}, l'alerte s'affiche : ${…} n'échappe pas le HTML. Avec <c:out>, le texte s'affiche tel quel et rien ne s'exécute.


4. Avec JSF, que n'écrirait-on plus à la main ?

La lecture des paramètres et leur conversion (parseInt, parseDouble) : les champs sont liés directement aux propriétés d'un bean.
La validation, déclarée dans la vue (f:validateLongRange, f:validateDoubleRange, f:validateLength).
Le réaffichage du formulaire avec les valeurs saisies et les messages d'erreur (h:message).
L'échappement du texte, fait par défaut par h:outputText.

### Étape 8

1. Pourquoi la bibliothèque jakarta.servlet-api n'est-elle pas dans le WAR ?

Parce que dans le pom.xml, elle a la portée <scope>provided</scope>. Maven l'utilise pour compiler, mais ne l'emballe pas, car le serveur d'applications (Tomcat, Jetty) la fournit déjà à l'exécution. Une deuxième copie dans le WAR pourrait provoquer des conflits de classes.

2. Sur un serveur Tomcat, où déposer le fichier pour le déployer ?

Dans le dossier webapps/ de Tomcat (version 10.1 ou plus récente) :

cp target/mes-notes-api-1.0.war /chemin/vers/tomcat/webapps/

Tomcat le décompresse et le déploie automatiquement, avec la configuration par défaut. L'application est alors accessible sous /mes-notes-api-1.0/, ou à la racine / si vous renommez le fichier ROOT.war.

## TP 7

### Étape 0
- Le serveur Tomcat est embarqué dans l'application (dépendance Maven), plus besoin de lancer Jetty.
- @SpringBootApplication = @SpringBootConfiguration + @EnableAutoConfiguration + @ComponentScan.
- application.properties : nom de l'application ; port 8081 ; base H2 en mémoire ; tables créées au démarrage et supprimées à l'arrêt ; SQL affiché ; data.sql exécuté après la création des tables. La classe Base est remplacée par datasource.url (connexion) et ddl-auto (tables).

### Étape 1
- Constructeur protected : JPA crée un objet vide puis remplit ses champs.
- Différences avec Base : colonne code, NOT NULL, clé étrangère, bigint, float(53) au lieu de DECIMAL(4,2).
- etudiant_id et matiere_id : conversion en snake_case ; matiere_id = attribut + clé primaire.
- @ManyToOne : colonne matiere_id obligatoire et clé étrangère. Les données sont perdues à la relance.

### Étape 2
- Spring Data JPA crée l'implémentation au démarrage (findByEtudiantIdd fait échouer le démarrage).
- Le JPQL parle des entités et attributs, le SQL des tables et colonnes. :id est un paramètre lié : pas d'injection.

### Étape 3
- L'objet vient du conteneur Spring : injection de dépendances.
- Dans mr.fst.autre : 404, car le paquet n'est pas parcouru.
- Plus besoin d'écrire la connexion, le SQL, la boucle sur le ResultSet ni la conversion JSON.

### Étape 4
- Renvoyer l'entité remplace matiereId par l'objet matiere : contrat non respecté et risque de fuite de données.
- Couches : contrôleurs (web), service (métier), repositories (données), entités (modèle), records (DTO).

### Étape 5
- POST 201 (Location: /api/notes/6), PATCH 200, DELETE 204.
- L'update vient du dirty checking au commit de la transaction. Sans @Transactional, rien n'est enregistré.
- etudiantId est ignoré par le PATCH, comme dans l'API fournie.

### Étape 6
- Spring refuse "3 OR 1=1" en convertissant le paramètre en Long. En String, il n'y aurait pas d'injection avec un paramètre lié, mais un risque d'erreur 500.

### Étape 7
- 3 select avant, 1 avec JOIN FETCH. 30 notes et 30 matières : 31 requêtes.
- EAGER : chargé tout de suite ; LAZY : à la demande. @ManyToOne : EAGER ; @OneToMany : LAZY.

### Étape 8
| Tâche | TP 6 | TP 7 |
|---|---|---|
| Choisir la méthode | conteneur (@WebServlet, doGet) | Spring (@GetMapping...) |
| Convertir les paramètres | notre code | Spring |
| Connexion | notre code | Spring (pool) |
| SQL | notre code | Hibernate / Spring Data |
| JSON | notre code (Gson) | Spring (Jackson) |
| Validation | des if | @Valid |
| Transaction | aucune gestion explicite | @Transactional |

Lignes Java : api/java 314, api/spring 358 (la version Spring fait plus de choses).
