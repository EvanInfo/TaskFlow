# Captures du TP6

Les captures de l'API ont été faites avec Postman et MySQL Workbench. Celles de l'application ont été prises sur mon téléphone Android avec Expo Go, connecté à l'API `taskflow-api` lancée sur mon PC.

## Partie 1 : inscription et connexion

- `1_mysql_avant.png` : Avant le TP6, un " SELECT id, nom, email, mot_de_passe " sur la table `utilisateurs` montre que les deux comptes, Evan Zucchiatti et Jack Doe, ont leur mot de passe " test " enregistré en clair.
- `1_postman_connexion_200.png` : Requête A4 `POST /api/connexion` avec le compte de Léa Martin, créé juste avant par la requête d'inscription A1. L'API répond 200 avec un token JWT et les informations du compte (id 3, nom et email), sans le mot de passe.
- `1_postman_connexion_401.png` : La même requête avec un mauvais mot de passe, " Secret13 ". L'API répond 401 avec le message " Identifiants invalides ". C'est le même message quand l'email n'existe pas, pour ne pas indiquer si un compte existe.
- `1_mysql_apres.png` : Après avoir lancé `node scripts/hacher-mots-de-passe.js`, la même requête montre que les trois mots de passe commencent par `$2b$10$`. Ce sont des hash bcrypt (10 tours) et plus aucun mot de passe n'est stocké en clair, y compris celui de Léa enregistré par l'API à l'inscription.

## Partie 2 : routes protégées

- `2_postman_sans_token_401.png` : `GET /api/taches` sans en-tête `Authorization`. Le middleware `verifierToken` bloque la requête avec un 401 " Token manquant ou invalide ".
- `2_postman_profil_200.png` : `GET /api/profil` avec le token de Léa. L'API retrouve l'utilisateur à partir du token et renvoie son id, son nom et son email.
- `2_postman_autre_utilisateur_404.png` : Avec le token de Léa, `GET /api/taches/1` demande une tâche qui appartient à Evan. Comme les requêtes SQL filtrent sur `utilisateur_id`, l'API répond 404 " Tâche introuvable ", exactement comme si la tâche n'existait pas.

## Partie 3 : écrans de connexion

- `3_inscription_validation.png` : Écran d'inscription avec un mot de passe de 6 caractères. La règle " 8 caractères minimum, dont une majuscule et un chiffre " passe en rouge et le bouton " Créer mon compte " reste grisé tant que le formulaire n'est pas valide.
- `3_connexion_erreur.png` : Écran de connexion avec un mauvais mot de passe. Le message " Identifiants invalides " renvoyé par l'API s'affiche en rouge sous les champs.
- `3_taches_connecte.png` : Après la connexion avec mon compte, la liste n'affiche que mes 6 tâches. Le bandeau " Temps réel connecté " montre que le WebSocket a accepté le token. Les onglets " Tâches " et " Profil " sont en bas de l'écran.
- `3_profil.png` : L'onglet " Profil " affiche mes initiales " EZ ", mon nom et mon email, récupérés avec `GET /api/profil`, et le bouton rouge " Se déconnecter ". Ce bouton supprime le token de SecureStore et ramène à l'écran de connexion.

## Partie 4 : finitions

- `4_confirmation_suppression.png` : Un appui sur " Supprimer " ouvre une alerte " Supprimer la tâche ? " qui rappelle le titre de la tâche, ici " Test ", avec les boutons " Annuler " et " Supprimer ". La tâche n'est supprimée qu'après confirmation.
- `4_liste_vide.png` : Connecté avec le compte de Léa, qui n'a encore aucune tâche, la liste affiche " Aucune tâche pour le moment " et invite à utiliser le bouton " + Ajouter ".
- `4_erreur_serveur.png` : API arrêtée. Le bandeau passe à " Temps réel déconnecté, reconnexion… " et la liste affiche " Impossible de joindre le serveur " avec un bouton " Réessayer ". Une fois l'API relancée, " Réessayer " recharge la liste.
- `4_error_boundary.png` : Pour tester l'ErrorBoundary, j'ai ajouté temporairement un `throw new Error('Test ErrorBoundary')` dans l'écran Profil. L'application affiche son écran de secours, " Oups, quelque chose s'est mal passé ", avec un bouton " Réessayer ". Le bandeau " Test ErrorBoundary " en bas de l'écran vient d'Expo, qui signale l'erreur en mode développement. J'ai retiré la ligne après la capture.
