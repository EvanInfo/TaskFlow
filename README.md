
## Installation

```bash
# Cloner le repo
git clone https://github.com/EvanInfo/TaskFlow.git
cd TaskFlow

# Installer les dépendances
npm install
```

## Lancer l'application

```bash
npx expo start
```

## Connexion à l'API (TP4)

L'application lit et écrit ses tâches dans MySQL via l'API `taskflow-api` (dépôt séparé).

1. Lancer MySQL, puis l'API : `npm run dev` dans `taskflow-api`.
2. Copier `.env.example` en `.env` et y mettre l'adresse IP du PC (`ipconfig`), pas `localhost`.
3. Lancer l'application avec `npx expo start`, puis scanner le QR code avec Expo Go
   (le téléphone doit être sur le même Wi-Fi que le PC).

Les captures du TP4 sont dans `captures-tp4/`.

## Fonctionnalités connectées (TP5)

1. Appliquer `database/migration_tp5.sql` sur la base `taskflow` (une seule fois).
2. Dans `taskflow-api` : `npm install` (multer et ws), puis `npm run dev`.
3. Dans l'application : `npm install`, puis `npx expo start` et ouvrir avec Expo Go sur un vrai téléphone
   (caméra et capteurs ne marchent pas sur le web).

| Fonctionnalité | Où |
|----------------|----|
| Lieu (GPS + adresse) | bouton « Lieu actuel » dans Ajouter, adresse et distance dans Détail |
| Photo (caméra / galerie, compressée en 1280 px) | boutons « Prendre » et « Galerie » dans Détail (et « Photo » dans Ajouter) |
| Rappel 1 h avant l'échéance | champ « Échéance » dans Ajouter, annulé quand la tâche est terminée ou supprimée |
| Secouer pour rafraîchir | écran d'accueil (seuil 1,8 g, anti-rebond 1 s) |
| Synchronisation temps réel | écran d'accueil, WebSocket avec reconnexion 1 s, 2 s, 4 s... 30 s max |

Fichiers ajoutés : `src/services/permissions.js`, `lieu.js`, `photo.js`, `notifications.js`,
`src/hooks/useSecousse.js`, `useTempsReel.js`, `useOuvertureNotification.js`, `src/utils/distance.js`, `dates.js`.

Remarque : dans Expo Go les fenêtres de permission affichent « Expo Go » et pas les textes de `app.json` ;
ces textes ne sont utilisés que dans un vrai build de l'application.

Captures : `captures-tp5/`.
