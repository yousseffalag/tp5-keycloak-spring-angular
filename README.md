# Comptoir · TP5 Keycloak, Spring et Angular

**Youssef Falag · BDCC · Groupe Maven et racine Java `falag.youssef`**

Comptoir permet à un utilisateur de consulter des clients et des commandes, et à un administrateur métier de consulter aussi le catalogue. Ouvrez la commande **BC-2406** pour suivre le parcours complet. Angular interroge le service commandes, qui transmet le JWT de l’utilisateur au service inventaire. L’écran réunit les noms des trois articles, les quantités et un total de **740,00 MAD**.

[Ouvrir l’application locale](http://localhost:4200) · [Console Keycloak](http://localhost:8080/admin/) · [Collection Postman](postman/TP5.postman_collection.json)

## Architecture

```mermaid
flowchart LR
    UI["Angular · 4200"] <-->|"Code + PKCE / S256"| KC["Keycloak 19 · 8080"]
    UI -->|"JWT utilisateur"| INV["inventory-service · 8087"]
    UI -->|"JWT utilisateur"| ORD["order-service · 8088"]
    ORD -->|"OpenFeign · même JWT"| INV
    INV --> DB1[("H2 inventaire")]
    ORD --> DB2[("H2 commandes")]
    INV -. "Clés publiques" .-> KC
    ORD -. "Clés publiques" .-> KC
```

Les deux API Spring Boot 3.5.8 vérifient la signature, l’émetteur du realm et l’audience `tp5-api`. Le module commun [api-security](api-security/src/main/java/falag/youssef/security/ApiSecurity.java) convertit `realm_access.roles` en autorités Spring et autorise les requêtes CORS provenant de l’interface locale. Le [client OpenFeign](order-service/src/main/java/falag/youssef/orders/InventoryClient.java) transmet le jeton uniquement au service inventaire. Les prix facturés et les quantités restent dans la base commandes.

| Service | Ressource | Autorisation |
| --- | --- | --- |
| Inventaire | `GET /api/products` | `ADMIN` |
| Inventaire | `GET /api/products/{id}` | `USER` ou `ADMIN` |
| Inventaire | `GET /api/customers` | `USER` |
| Commandes | `GET /api/orders` et `GET /api/orders/{id}` | `USER` |
| Chaque API | `/swagger-ui/index.html` et `/v3/api-docs` | Public |

## Démarrer sous Windows

Utiliser trois fenêtres PowerShell ouvertes à la racine du dépôt. Il faut un **runtime Java 17** pour Keycloak 19, un **JDK 21** pour Spring et **Node.js 22.14** ou une version compatible avec Angular 18. Chrome est utilisé pour les captures automatisées. Les services écoutent sur la boucle locale. Utiliser `localhost` dans le navigateur pour respecter l’origine et l’émetteur configurés.

**1. Démarrer Keycloak.** Pour une première installation, télécharger et décompresser la distribution officielle dans `.run`.

```powershell
New-Item -ItemType Directory -Force .run | Out-Null
$archive = 'https://repo.maven.apache.org/maven2/org/keycloak/keycloak-quarkus-dist/19.0.3/keycloak-quarkus-dist-19.0.3.zip'
Invoke-WebRequest $archive -OutFile .run/keycloak-19.0.3.zip
Expand-Archive .run/keycloak-19.0.3.zip -DestinationPath .run
```

Dans cette fenêtre, faire pointer `JAVA_HOME` vers Java 17. Sur le poste utilisé pour ce TP, le runtime est déjà décompressé sous `.run/jre17`.

```powershell
$env:JAVA_HOME = (Get-ChildItem -Directory .run/jre17 | Select-Object -First 1).FullName
powershell -ExecutionPolicy Bypass -File scripts/start-keycloak.ps1 -KeycloakHome .run/keycloak-19.0.3
```

Sur un autre poste, remplacer la première ligne par le chemin de son installation Java 17. Le script crée l’admin `admin`, prépare les secrets et importe [bdcc-realm](keycloak/bdcc-realm.template.json) au premier démarrage. Keycloak conserve ses données dans `.run/bdcc-keycloak.mv.db`. Le fichier privé `.run/credentials.json` contient `admin` pour la console, `userPassword` pour les comptes de démonstration et `clientSecret` pour le client machine. Ces fichiers sont exclus de Git.

**2. Compiler et lancer les API.** Dans la deuxième fenêtre, adapter le chemin au JDK 21 installé.

```powershell
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-21.0.12.1'
.\mvnw.cmd -B verify
powershell -ExecutionPolicy Bypass -File scripts/start-services.ps1
```

Le lanceur affiche les PID. Les journaux sont dans `.run/inventory-service.log` et `.run/order-service.log`. Les bases H2 des deux API sont en mémoire et retrouvent leurs données de démonstration au redémarrage. Après le message `Started`, les documentations interactives sont disponibles sur [Swagger Inventaire](http://localhost:8087/swagger-ui/index.html) et [Swagger Commandes](http://localhost:8088/swagger-ui/index.html).

**3. Lancer Angular.** Dans la troisième fenêtre, installer les dépendances verrouillées puis ouvrir l’application.

```powershell
cd frontend
npm.cmd ci
npm.cmd start
```

Ouvrir [Comptoir](http://localhost:4200/orders). Pour arrêter une session lancée ainsi, utiliser `Ctrl+C` dans les fenêtres Keycloak et Angular, puis `Stop-Process -Id <PID>` pour chacun des deux PID affichés par le lanceur Spring.

## Comptes et parcours

| Compte | Accès | Parcours à essayer |
| --- | --- | --- |
| `user1` | `USER` | Ouvrir les commandes, leur détail et le répertoire clients. Un accès direct à `/products` affiche « Accès réservé ». |
| `user2` | `USER`, `ADMIN` | Ouvrir le menu **Produits** et consulter prix et stock. |
| `otp-demo` | `USER`, action `CONFIGURE_TOTP` | Enregistrer une application d’authentification lors de la première connexion. |
| `admin` dans `master` | Administration Keycloak | Choisir `bdcc-realm` pour examiner clients, utilisateurs, rôles et sessions. |

Pour obtenir le mot de passe des comptes métier sur le poste de démonstration, exécuter cette commande à la racine.

```powershell
(Get-Content -Raw .run/credentials.json | ConvertFrom-Json).userPassword
```

Le realm autorise aussi l’inscription et attribue `USER` par défaut. Le client public `ecom-angular` utilise le code d’autorisation avec PKCE et le contrôle silencieux de session. Le client public `app-test` active le flux mot de passe pour l’exercice Postman. Le client confidentiel `ecom-machine` utilise son propre compte de service.

## Rejouer les exercices OAuth et les contrôles

Importer la [collection TP5](postman/TP5.postman_collection.json) dans Postman. Définir les valeurs locales de `userPassword` et `clientSecret` dans un environnement actif à partir de `.run/credentials.json`, puis exécuter la collection dans l’ordre. Les requêtes transmettent automatiquement les jetons aux étapes suivantes. Le lanceur Newman utilise la même collection et lit directement le fichier privé.

```powershell
npm.cmd --prefix verification ci
node verification/postman.mjs
node verification/token-policy.mjs
node verification/capture.mjs
```

| Vérification exécutée | Résultat observé |
| --- | --- |
| Collection Postman via Newman | 12 requêtes, 20 assertions réussies |
| Accès anonyme aux commandes | HTTP 401 |
| Catalogue avec `user1`, puis `user2` | HTTP 403, puis HTTP 200 et six produits |
| Détail `BC-2406` avec `user1` | HTTP 200, trois lignes enrichies par OpenFeign, total 740 MAD |
| Commande inconnue avec un utilisateur autorisé | HTTP 404 |
| Client machine | Jeton de `service-account-ecom-machine`, lecture des commandes autorisée |
| Inscription | Le rôle composite attribué par défaut inclut `USER` après un import neuf |
| Navigation Chrome | Connexion, liste, détail, clients, refus d’accès, déconnexion, catalogue administrateur et rôles du realm |

L’analyse locale des JWT a donné les valeurs ci-dessous. Le script de politique modifie temporairement le realm, demande une nouvelle paire de jetons, mesure `exp − iat`, puis restaure et vérifie les réglages initiaux. Utiliser ce script sur le realm de démonstration.

| Jeton de `app-test` | En-tête `alg` | Claim `typ` | Durée initiale | Durée testée |
| --- | --- | --- | ---: | ---: |
| Accès | `RS256` | `Bearer` | 300 s | 120 s |
| Renouvellement | `HS256` | `Refresh` | 1 800 s | 900 s |

Le jeton d’accès identifie le compte dans `preferred_username`, les rôles dans `realm_access.roles` et la destination dans `aud`. Le client présente le jeton de renouvellement à l’endpoint OIDC pour recevoir un nouveau jeton d’accès. Les captures et les exemples publiés omettent les valeurs complètes des jetons.

## Captures de l’exécution

### Connexion à Comptoir

![Formulaire de connexion Keycloak du realm bdcc-realm](docs/screenshots/01-keycloak-login.png)

### Commandes et clients

**Registre des commandes.** `user1` peut consulter les six commandes et ouvrir leur détail.

![Registre des commandes avec le client, le statut, le nombre de lignes et le montant](docs/screenshots/02-commandes.png)

**Détail de BC-2406.** Le service commandes récupère les noms des articles auprès du service inventaire via OpenFeign.

![Trois lignes de commande pour Atelier Safran, pour un total de 740,00 MAD](docs/screenshots/03-detail.png)

**Répertoire clients.** Le rôle `USER` donne accès aux coordonnées des maisons partenaires.

![Répertoire des clients avec leur ville et leur adresse e-mail](docs/screenshots/04-clients.png)

### Accès au catalogue selon le rôle

**Compte `user1`.** Une navigation directe vers `/products` affiche le refus d’accès.

![Page Accès réservé affichée pour le compte user1](docs/screenshots/05-acces-reserve.png)

**Compte `user2`.** Le rôle `ADMIN` permet d’ouvrir le catalogue.

![Catalogue des six produits avec leurs prix et les quantités en stock](docs/screenshots/06-produits.png)

### Rôles dans Keycloak

![Console Keycloak affichant les rôles USER et ADMIN du realm bdcc-realm](docs/screenshots/07-roles-keycloak.png)

Les images proviennent de Chrome connecté aux services locaux. Le [scénario de capture](verification/capture.mjs) vérifie les écrans avant d’enregistrer les PNG. La variable facultative `CHROME_PATH` permet de choisir l’exécutable Chromium.

## Références

Les dates d’auteur et de commit suivent la chronologie demandée des **23 et 24 novembre 2026**, à partir de **11 h 00** à Casablanca. La compilation, les tests et les captures de cette livraison ont été effectués le **18 décembre 2026**. La commande `git log --reverse --format="%ai | %ci | %s"` affiche les deux horodatages.

Les trois vidéos de l’énoncé couvrent successivement la configuration IAM, l’intégration Spring et Angular, puis la propagation du JWT. [Keycloak](https://www.youtube.com/watch?v=GkdfhMiok3c) · [Spring et Angular](https://www.youtube.com/watch?v=33B_nQgQaSs) · [OpenFeign](https://www.youtube.com/watch?v=YQRYMKbfJTA)

Les mécanismes de validation côté API et de session côté navigateur sont décrits dans les documentations officielles. [Spring Security OAuth2 Resource Server](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html) · [Adaptateur JavaScript Keycloak](https://www.keycloak.org/securing-apps/javascript-adapter)
