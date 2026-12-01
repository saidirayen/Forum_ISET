# Forum ISET — React Native (Expo) + Spring Boot (JWT)

Application mobile de forum académique connectée à une API Spring Boot. Étudiants (`STUDENT`) et enseignants (`PROF`) peuvent se connecter, publier, commenter et consulter des annonces. L’authentification utilise des **jetons JWT** (access token + refresh token).

## Démarrage

Prérequis : Node 22.13+ (Expo SDK 58), JDK 25, Maven, MySQL, Expo Go sur Android.

```bash
# Backend (port 8081)
cd backend
mvn spring-boot:run

# Application mobile (Metro port 8082)
cd frontend/mobile
npm install
npx expo start --port 8082

# Interface web administrateur (port 5173)
cd frontend/web
npm install
npm run dev
```

La base `forum_iset` doit être accessible (voir `backend/src/main/resources/application.properties`). Le téléphone et le PC doivent être sur le même Wi-Fi. L’URL de l’API mobile est définie dans `frontend/mobile/src/api/api.js` :

```js
baseURL: "http://172.16.20.77:8081/api"
```

## Architecture du projet

```text
Projet/
  README.md    Documentation de l'application
  backend/     API Spring Boot, sécurité JWT, JPA/MySQL
  frontend/
    mobile/    Application Expo / React Native
    web/       Interface React d'administration
  docs/        Rapports et captures d'écran Expo Go
```

### `backend/` — Spring Boot

```text
backend/
  pom.xml
  src/main/resources/
    application.properties
  src/main/java/
    ForumApplication.java
    config/DataInitializer.java
    controller/
      AdminController.java
      AnnonceController.java
      AuthController.java
      GlobalExceptionHandler.java
      MeController.java
      PublicationController.java
    dao/
      AnnonceDao.java  CommentaireDao.java  MatriculeDao.java
      PublicationDao.java  RefreshTokenDao.java  UserDao.java
    dto/
      AnnonceRequest.java  AnnonceResponse.java  AuthResponse.java
      AuthTokens.java  ChangePasswordRequest.java  CommentaireRequest.java
      CommentaireResponse.java  CreateProfRequest.java  DeleteAccountRequest.java
      ForgotPasswordRequest.java  LoginRequest.java  MatriculeRequest.java
      MatriculeResponse.java  ProfileRequest.java  PublicationRequest.java
      PublicationResponse.java  RefreshTokenRequest.java  RegisterRequest.java
      StatistiquesResponse.java  StatutRequest.java  UserResponse.java
    entites/
      Admin.java  Annonce.java  Commentaire.java  Matricule.java
      Prof.java  Publication.java  RefreshToken.java  StatutCompte.java
      Student.java  User.java
    security/
      ActiveAccountFilter.java  CustomUserDetailsService.java
      JwtAuthenticationFilter.java  JwtService.java  SecurityConfig.java
    service/
      AnnonceService.java  MatriculeService.java  PublicationService.java
      RefreshTokenService.java  StatistiquesService.java  UserService.java
```

| Fichier / groupe | Rôle |
|---|---|
| `pom.xml` | Dépendances Spring Boot, JPA, Security, Validation, MySQL, JJWT 0.12.7. |
| `application.properties` | Port 8081, datasource MySQL, `ddl-auto=update`, secret JWT et durées des jetons. |
| `ForumApplication.java` | Point d’entrée Spring Boot ; scan des packages `controller`, `service`, `dao`, `dto`, `entites`, `security`, `config`. |
| `config/DataInitializer.java` | Crée les comptes/publications/annonces de démonstration au démarrage. |
| `controller/AuthController.java` | Routes `/api/auth/**` : register, login, refresh, logout, forgot-password, password, profile, account. |
| `controller/MeController.java` | `GET /api/me` : renvoie le profil à partir du JWT. |
| `controller/PublicationController.java` | CRUD publications et commentaires : l’identité vient du JWT via `Authentication`. |
| `controller/AnnonceController.java` | CRUD annonces ; création/modification réservées aux `PROF`, suppression autorisée aux `PROF` et `ADMIN`. |
| `controller/AdminController.java` | Routes `/api/admin/**` : statistiques, comptes, matricules, désactivation des inactifs (consommées par l’interface web). |
| `controller/GlobalExceptionHandler.java` | Traduit les erreurs métier/validation/auth en JSON `{ "erreur": ... }`. |
| `dao/*.java` | Accès JPA : `UserDao`, `RefreshTokenDao`, `PublicationDao`, `CommentaireDao`, `AnnonceDao`, `MatriculeDao`. |
| `entites/User.java` | Entité abstraite (id, email, mot de passe BCrypt, statut, dernière connexion) ; héritage `Student`/`Prof`/`Admin`. |
| `entites/RefreshToken.java` | Hash SHA-256 du refresh token, email, expiration et champ `revoque`. En pratique, la révocation supprime la ligne en base. |
| `entites/*.java` (autres) | `Publication`, `Commentaire`, `Annonce`, `Matricule`, `StatutCompte`, sous-classes utilisateur. |
| `security/JwtService.java` | Construit et valide les JWT signés HMAC-SHA256 ; claims `sub`, `role`, `type`, `iat`, `exp`, `jti`. |
| `security/JwtAuthenticationFilter.java` | Lit `Authorization: Bearer <accessToken>`, valide le jeton et alimente le `SecurityContext`. |
| `security/ActiveAccountFilter.java` | Vérifie l’existence et le statut du compte (banni/en attente) pour chaque requête authentifiée ; `INACTIF` est contrôlé au refresh et réactivé à la connexion. |
| `security/CustomUserDetailsService.java` | Charge l’utilisateur depuis la base et fournit ses rôles à Spring Security. |
| `security/SecurityConfig.java` | Mode `STATELESS`, règles d’accès par rôle, endpoints publics, filtres JWT, réponses 401/403 JSON. |
| `service/UserService.java` | Inscription, connexion, profil, mot de passe, statuts, suppression, désactivation des inactifs. |
| `service/RefreshTokenService.java` | Émet, stocke, fait tourner et révoque les refresh tokens (rotation à chaque renouvellement). |
| `service/PublicationService.java` | Logique métier publications/commentaires et contrôle de l’auteur. |
| `service/AnnonceService.java` | Logique métier annonces et contrôle de l’auteur. |
| `service/MatriculeService.java` | Référentiel des matricules en base : création, modification et suppression par l’administrateur ; sert à valider le couple matricule/email à l’inscription. |
| `service/StatistiquesService.java` | Agrégation des compteurs pour l’administration. |
| `dto/AuthResponse.java`, `AuthTokens.java`, `RefreshTokenRequest.java` | Contrat JSON des jetons et du renouvellement. |
| `dto/LoginRequest.java`, `RegisterRequest.java`, `ForgotPasswordRequest.java`, `ChangePasswordRequest.java`, `ProfileRequest.java`, `DeleteAccountRequest.java`, `CreateProfRequest.java`, `StatutRequest.java` | Corps des requêtes avec validation Bean Validation. |
| `dto/UserResponse.java`, `PublicationRequest/Response.java`, `CommentaireRequest/Response.java`, `AnnonceRequest/Response.java`, `MatriculeRequest/Response.java`, `StatistiquesResponse.java` | DTO de sortie/entrée des ressources métier. |

### `frontend/mobile/` — Expo / React Native

```text
frontend/mobile/
  App.js  index.js  app.json  package.json
  assets/
  src/
    api/          api.js  authService.js  publicationService.js  annonceService.js
    context/      AuthContext.js
    navigation/   RootNavigator.js
    screens/      LoginScreen.js  ForgotPasswordScreen.js  RegisterScreen.js
                  PublicationsScreen.js  PublicationDetailsScreen.js
                  AnnoncesScreen.js  ProfilScreen.js  AdminHomeScreen.js
    components/   AddPublication.js  EditPublication.js  PublicationList.js
                  AddAnnonce.js  EditAnnonce.js  AnnonceList.js
```

| Fichier / groupe | Rôle |
|---|---|
| `App.js`, `index.js`, `app.json`, `package.json` | Racine Expo, `AuthProvider`, `RootNavigator`, configuration et dépendances. |
| `assets/` | Logo FI et icônes. |
| `src/api/api.js` | Instance Axios, intercepteur `Authorization: Bearer`, refresh sur 401 avec `_retry`, `refreshEnCours` mutualisé, purge des jetons. |
| `src/api/authService.js` | `register`, `login`, `fetchMe`, `logout`, `changerMotDePasse`, `motDePasseOublie` ; persistance des jetons dans SecureStore et du profil dans AsyncStorage. |
| `src/api/publicationService.js`, `annonceService.js` | Appels CRUD métier via `api`. |
| `src/context/AuthContext.js` | `user`, `loading`, `login`, `logout`, restauration via `GET /me`, purge si le refresh échoue. |
| `src/navigation/RootNavigator.js` | Navigation unique : `ADMIN` affiche `AdminHomeScreen`, tandis que `STUDENT` et `PROF` accèdent aux onglets `Publications / Annonces / Profil` et aux détails. |
| `src/screens/LoginScreen.js` | Formulaire contrôlé, erreurs 401/403 (compte en attente ou banni), liens « Mot de passe oublié ? » et « Créer un compte ». |
| `src/screens/ForgotPasswordScreen.js` | Email + nouveau mot de passe + confirmation, validation frontend. |
| `src/screens/RegisterScreen.js` | Inscription étudiante (nom, prénom, matricule, email, mot de passe) avec rappel d’utiliser un matricule existant et son email associé ; retour au login avec le message « Compte créé. En attente d’autorisation de l’administrateur. ». |
| `src/screens/PublicationsScreen.js`, `PublicationDetailsScreen.js` | Liste, CRUD et commentaires avec contrôle auteur. |
| `src/screens/AnnoncesScreen.js`, `ProfilScreen.js` | Annonces selon rôle, changement de mot de passe, déconnexion. |
| `src/screens/AdminHomeScreen.js` | Écran mobile réservé à l’administrateur : identité du compte, accès/renvoi vers l’interface web d’administration et déconnexion. |
| `src/components/AddPublication.js`, `EditPublication.js`, `PublicationList.js`, `AddAnnonce.js`, `EditAnnonce.js`, `AnnonceList.js` | Formulaires contrôlés et `FlatList` réutilisables (publications et annonces), sur le même modèle. |

### `frontend/web/` — React (interface administrateur)

```text
frontend/web/
  index.html  package.json  vite.config.js
  src/
    main.jsx  App.jsx  styles.css
    api/         client.js  admin.js
    context/     AuthContext.jsx
    components/  Layout.jsx  ui.jsx
    pages/       LoginPage.jsx  DashboardPage.jsx  ComptesPage.jsx
                 PublicationsPage.jsx  AnnoncesPage.jsx
```

| Fichier / groupe | Rôle |
|---|---|
| `vite.config.js` | Serveur sur 5173 et proxy `/api` vers `http://localhost:8081`. |
| `src/api/client.js` | Axios avec `Authorization: Bearer`, refresh mutualisé sur 401 et purge en cas d’échec. |
| `src/api/admin.js` | Appels `/api/admin/**` et modération `/api/publications`, `/api/commentaires`, `/api/annonces`. |
| `src/context/AuthContext.jsx` | Restauration via `GET /api/me` ; refuse tout rôle autre que `ADMIN`. |
| `src/components/Layout.jsx` | En-tête, navigation, nom/email et déconnexion. |
| `src/pages/LoginPage.jsx` | Formulaire identique au mobile, réservé aux comptes ADMIN. |
| `src/pages/DashboardPage.jsx` | Statistiques et accès rapides. |
| `src/pages/ComptesPage.jsx` | Autorisation des comptes en attente, statuts, création de professeurs, CRUD des matricules, désactivation des inactifs. |
| `src/pages/PublicationsPage.jsx`, `AnnoncesPage.jsx` | Consultation et suppression de tous les contenus. |

L’interface web utilise les mêmes jetons JWT que le mobile, stockés dans `localStorage` côté navigateur. Le login vérifie `role === "ADMIN"` : un étudiant ou un professeur est déconnecté immédiatement.

## Inscription et statuts

- `POST /api/auth/register` vérifie le **couple matricule/email dans la table `matricules`** : le matricule doit exister, l’email saisi doit être celui enregistré et le matricule ne doit pas déjà être utilisé. Aucun matricule n’est créé à l’inscription ; aucun token n’est émis.
- Les refus sont renvoyés au format `{"erreur": "..."}` : « Matricule inconnu », « L'email ne correspond pas au matricule » ou « Ce matricule est déjà associé à un compte ». Le référentiel est alimenté par l’administrateur dans l’interface web (`frontend/web`, onglet Comptes → Matricules).
- Le compte créé est `EN_ATTENTE` : l’application mobile revient au login avec « Compte créé. En attente d’autorisation de l’administrateur. » jusqu’à validation par l’administrateur.
- L’administrateur autorise le compte depuis `frontend/web` (`PUT /api/admin/users/{id}/statut` avec `ACTIF`).
- Un compte `BANNI` affiche l’indice « Compte banni » au login ; un compte `INACTIF` redevient `ACTIF` automatiquement à la connexion.
- Le lien « Mot de passe oublié ? » est distinct du lien « Créer un compte » dans l’écran de connexion mobile.

## Fonctionnement JWT

1. **Connexion** : `POST /api/auth/login` avec `{ email, password }`. Le serveur vérifie le mot de passe avec BCrypt, puis renvoie `{ accessToken, refreshToken, tokenType, expiresIn, user }`.
2. **Stockage** : dans le mobile, `accessToken` et `refreshToken` vont dans **Expo SecureStore** et le profil non sensible `user` dans **AsyncStorage** ; dans l’interface web, le couple de jetons et le profil sont conservés dans `localStorage`.
3. **Requêtes protégées** : l’intercepteur Axios ajoute automatiquement `Authorization: Bearer <accessToken>`. Le backend valide la signature et les claims via `JwtAuthenticationFilter`, puis contrôle le rôle.
4. **Restauration** : au démarrage, `AuthContext` appelle `fetchMe()` → `GET /api/me`. Le serveur est la source de vérité ; un échec purge les jetons et affiche Login.
5. **Renouvellement** : l’access token dure **60 s**. Sur une réponse `401` d’une ressource métier, l’intercepteur :
   - ne tente qu’une seule fois (`_retry`) et exclut les routes `/auth/` ;
   - mutualise les 401 simultanés avec une seule promesse `refreshEnCours` ;
   - envoie `POST /api/auth/refresh` avec le refresh token dans le corps ;
   - enregistre le nouveau couple de jetons (**rotation**) puis rejoue la requête initiale ;
   - purge tout et ramène à Login si le refresh échoue.
6. **401 vs 403** : `401` = jeton absent/invalide/expiré (refresh ou retour login) ; `403` = authentifié mais droits insuffisants, sans déconnexion automatique.
7. **Révocation** : `POST /api/auth/logout` envoie le refresh token au serveur qui le supprime ; la suppression locale a toujours lieu, même hors ligne. Changer le mot de passe ou réinitialiser révoque aussi les refresh tokens.
8. **Durées** : access token 60 secondes, refresh token 7 jours (configurables dans `application.properties`). Le payload d’un JWT est encodé, pas chiffré : aucun mot de passe n’y est placé.

| Route | Méthode | Description |
|---|---|---|
| `/api/auth/login` | POST | Authentification, retourne les deux jetons et le profil. |
| `/api/auth/refresh` | POST | Rotation du refresh token, nouveaux jetons. |
| `/api/auth/logout` | POST | Révocation du refresh token. |
| `/api/me` | GET | Profil connecté au démarrage de l’application. |
| `/api/auth/forgot-password` | POST | Réinitialisation du mot de passe (endpoint public). |
| `/api/auth/password` | PUT | Changement de mot de passe. |
| `/api/publications`, `/api/annonces` | GET/POST/PUT/DELETE | Ressources protégées par JWT et par rôle. |

## Navigation

`App.js` monte `AuthProvider` puis un **seul `RootNavigator`**. Pendant la restauration : spinner. Sans utilisateur : `Login` + `ForgotPassword` + `Register`. Avec utilisateur `ADMIN` : uniquement `AdminHomeScreen`. Avec utilisateur `STUDENT` ou `PROF` : onglets intégrés **Publications / Annonces / Profil** et écran `PublicationDetails`. Les onglets sont déclarés dans `RootNavigator.js` via `createBottomTabNavigator()`.

## Rôles

- `STUDENT` : publier, commenter, lire les annonces.
- `PROF` : mêmes onglets que `STUDENT`, plus création/modification de ses annonces ; la suppression d’annonce est autorisée à `PROF` et `ADMIN`.
- `ADMIN` : écran mobile dédié `AdminHomeScreen` avec renvoi vers l’interface web (`frontend/web/`) pour `/api/admin/**`, la gestion des comptes, matricules, statistiques et la modération.

Les contrôles d’affichage sont dans les écrans ; l’autorisation réelle est vérifiée côté serveur à chaque requête.

## Vérification de l’environnement

```bash
cd frontend/mobile && npx expo-doctor
cd backend && mvn -o -DskipTests compile
```

Pour observer le renouvellement automatique : connecte-toi, attends **60 secondes**, puis recharge une liste (par exemple les publications). Une seule requête `POST /api/auth/refresh` doit être envoyée, même si plusieurs appels échouent en même temps.
