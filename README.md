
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
