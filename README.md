# TaskFlow

TaskFlow est une application mobile de gestion de tâches, faite en React Native avec Expo (SDK 58) et expo-router. Chaque personne crée son compte et ne voit que ses propres tâches. Une tâche peut avoir une catégorie, une échéance avec un rappel, un lieu et une photo. Quand on modifie une tâche sur un téléphone, le changement apparaît tout de suite sur les autres appareils connectés au même compte.

Les données passent par l'API [taskflow-api](https://github.com/EvanInfo/taskflow-api) (Express et MySQL), qui est dans un dépôt séparé.

## Installation

Il faut Node.js, un serveur MySQL (celui de XAMPP suffit) et l'application Expo Go sur le téléphone. Le téléphone et le PC doivent être sur le même réseau Wi-Fi.

### Base de données

Exécuter les trois scripts du dossier `database/` dans cet ordre, dans MySQL Workbench ou en ligne de commande depuis le dossier `TaskFlow` :

```bash
mysql -u root -e "source database/schema.sql"
mysql -u root -e "source database/migration_tp5.sql"
mysql -u root -e "source database/demo.sql"
```

`demo.sql` vide les tables puis les remplit avec deux comptes et douze tâches. On peut le relancer pour revenir à l'état de départ avant une démonstration.

### API

```bash
git clone https://github.com/EvanInfo/taskflow-api.git
cd taskflow-api
npm install
cp .env.example .env
npm run dev
```

Dans `.env`, renseigner l'accès à MySQL et une clé `JWT_SECRET` (la commande pour en générer une est dans `.env.example`). Le README de l'API donne le détail.

### Application

```bash
git clone https://github.com/EvanInfo/TaskFlow.git
cd TaskFlow
npm install
cp .env.example .env
npx expo start
```

Dans `.env`, `EXPO_PUBLIC_API_URL` doit contenir l'adresse IP du PC qui fait tourner l'API (donnée par `ipconfig`), par exemple `http://192.168.1.20:3000/api`. Avec `localhost`, le téléphone chercherait l'API sur lui-même. On scanne ensuite le QR code avec Expo Go.

### Comptes de démonstration

| Nom             | Email                    | Mot de passe |
|-----------------|--------------------------|--------------|
| Evan Zucchiatti | evanzucchiatti@gmail.com | TaskFlow2026 |
| Jack Doe        | jack.doe@gmail.com       | TaskFlow2026 |

Evan a huit tâches (dont une avec un lieu et quatre avec une échéance), Jack en a quatre. Pour montrer l'écran « Aucune tâche pour le moment », il suffit de créer un nouveau compte depuis l'application.

## Architecture

```
src/
  app/                      routes expo-router, chaque fichier affiche un écran de src/screens
    _layout.tsx             racine : ErrorBoundary, AuthProvider et choix entre (auth) et (app)
    (auth)/                 connexion, inscription
    (app)/                  ajouter, tache/[id]
      (onglets)/            onglets Tâches et Profil
  navigation/               AuthNavigator, AppNavigator, OngletsNavigator
  screens/                  Accueil, Ajouter, Detail, Connexion, Inscription, Profil
  components/               TacheCard, ErrorBoundary
  context/AuthContext.js    token, connexion, inscription, déconnexion
  services/                 api.js (axios), notifications, lieu, photo, permissions
  hooks/                    useTempsReel (WebSocket), useSecousse, useOuvertureNotification
  utils/                    dates, distance (formule de Haversine)
  styles/couleurs.js        couleurs de l'application
  constants/categories.js   catégories proposées à l'ajout
database/                   schema.sql, migration_tp5.sql, demo.sql, et data.sql / requetes.sql du TP3
```

expo-router n'utilise pas de `App.js`. Son rôle est tenu par `src/app/_layout.tsx` : au lancement, `AuthContext` relit le token rangé dans SecureStore (trousseau iOS, Keystore Android). Tant qu'il n'y a pas de token, seul le groupe `(auth)` est accessible. Dès qu'il y en a un, l'application bascule sur `(app)`. C'est fait avec `Stack.Protected`, donc il n'y a aucune redirection à écrire dans les écrans.

`services/api.js` ajoute l'en-tête `Authorization: Bearer <token>` à chaque requête. Si l'API répond 401 alors qu'un token a été envoyé, l'application affiche « Session expirée » et revient à l'écran de connexion.

Le temps réel passe par un WebSocket ouvert sur le même port que l'API, avec le token dans l'adresse. Le serveur n'envoie à un appareil que les événements des tâches de son utilisateur. En cas de coupure, l'application se reconnecte après 1 s, puis 2 s, 4 s, et ainsi de suite jusqu'à 30 s entre deux essais.

## Fonctionnalités

- Inscription avec vérification de l'email et d'un mot de passe d'au moins 8 caractères, dont une majuscule et un chiffre. Le compte est connecté directement après l'inscription.
- Connexion, écran de profil et déconnexion. On reste connecté après avoir fermé l'application, jusqu'à l'expiration du token.
- Liste des tâches, ajout, détail, passage de « À faire » à « Terminée » et suppression après confirmation.
- Échéance avec un rappel une heure avant. Le rappel est annulé si la tâche est terminée ou supprimée, et tous les rappels sont annulés à la déconnexion.
- Lieu de la tâche à partir du GPS, avec l'adresse et la distance entre le téléphone et ce lieu.
- Photo prise avec l'appareil ou choisie dans la galerie, réduite à 1280 px de large avant l'envoi.
- Secouer le téléphone recharge la liste.
- Synchronisation en temps réel entre les appareils d'un même compte.
- Chaque écran affiche un indicateur pendant le chargement et un message d'erreur avec un bouton « Réessayer ». La liste a aussi un message quand elle est vide. Si un écran plante, l'ErrorBoundary affiche un écran de secours au lieu de fermer l'application.

## Limites connues

- Le token est valable 7 jours et il n'y a pas de refresh token. Passé ce délai, il faut se reconnecter.
- La déconnexion supprime le token du téléphone, mais l'API ne le révoque pas. Un token copié reste donc valable jusqu'à son expiration.
- L'API tourne en HTTP. Sur un réseau public, le mot de passe et le token passeraient en clair. Il faudrait HTTPS avant une mise en ligne.
- Le token du WebSocket est dans l'URL (`?token=`), qui peut se retrouver dans des logs de serveur ou de proxy.
- Les photos de `/uploads` sont accessibles sans token. Leur nom contient l'id de la tâche et l'heure d'envoi, il n'est donc pas secret.
- Aucune limite sur le nombre de tentatives de connexion.
- Les rappels sont des notifications locales : ils ne sont programmés que sur le téléphone où la tâche a été créée ou modifiée.
- Le titre, la description et la catégorie d'une tâche ne se modifient pas depuis l'application, et il n'y a pas de mode hors ligne ni de « mot de passe oublié ».
- Dans Expo Go, les demandes de permission affichent « Expo Go » au lieu de « TaskFlow ». Les textes de `app.json` ne servent que dans un vrai build.

## Captures

Les captures de chaque TP sont dans `captures-tp4/`, `captures-tp5/` et `captures-tp6/`, chacune avec un README qui les décrit.
