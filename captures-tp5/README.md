# Captures du TP5

Les captures de l'application ont été prises sur mon téléphone Android avec Expo Go, connecté à l'API `taskflow-api` lancée sur mon PC. J'ai ensuite vérifié dans MySQL Workbench et dans le dossier de l'API ce que le serveur avait enregistré.

L'application tournant dans Expo Go, les fenêtres de permission d'Android affichent " Expo Go " et non " TaskFlow ".

## Lieu de la tâche

- `2_detail_sans_lieu.jpg` : Écran de détail de la tâche " Tester sur téléphone " avant les tests, avec les messages " Aucun lieu associé à cette tâche " et " Pas encore de photo ".
- `2_permission_position.jpg` : Au premier appui sur " Utiliser ma position actuelle ", Android demande l'accès à la position. On peut choisir une position exacte ou approximative, et l'autoriser pendant l'utilisation de l'appli ou uniquement cette fois-ci.
- `2_detail_lieu.jpg` : Une fois la permission accordée, le détail affiche l'adresse trouvée par géocodage inverse, " 6 Rue Ampère, 31670 Labège ", et les coordonnées 43.5483, 1.5048. La distance calculée avec la formule de Haversine indique " à 0 m de vous ", ce qui est normal puisque le lieu vient d'être pris à l'endroit où se trouve le téléphone.

## Photo

- `3_permission_camera.jpg` : Au premier appui sur " Prendre ", Android demande l'autorisation de prendre des photos et d'enregistrer des vidéos.
- `3_galerie.jpg` : Le bouton " Galerie " ouvre le sélecteur de photos d'Android, sans demander de permission.
- `3_dossier_uploads.png` : Après l'envoi, la photo se trouve dans le dossier `uploads` de l'API sous le nom `tache-9-1796645429691.jpg` (`tache-<id>-<horodatage>`). Le fichier fait 1280 × 960 pixels pour 268 Ko : l'application l'a réduit à 1280 px de large et recompressé avant de l'envoyer.

## Vérification dans MySQL

- `3_mysql_taches.png` : Un "Select" sur la table `taches` dans MySQL Workbench montre que la tâche 9 a bien été mise à jour : latitude 43.5482933, longitude 1.5048109, adresse " 6 Rue Ampère, 31670 Labège " et `photo_url` à `/uploads/tache-9-1796645429691.jpg`. Les autres tâches gardent `NULL` dans ces colonnes, ajoutées par la migration du TP5.
