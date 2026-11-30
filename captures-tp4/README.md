# Captures du TP4

Les captures de l'API ont été réalisées avec Postman. Celles de l'application proviennent directement de mon téléphone connecté à cette même API, et MySQL Workbench m'a servi à vérifier en temps réel les modifications dans la base de données.

## Tests de l'API avec Postman

- `1. GET_taches.png` : Un appel `GET /api/taches` retourne l'ensemble des tâches accompagnées du nom de leur catégorie.
- `GET_tache_id.png` : Un appel `GET /api/taches/9999` retourne le message " Tâche introuvable ", cet identifiant n'existant pas en base.
- `POST_taches.png` : L'envoi d'une requête `POST /api/taches` avec un titre, une catégorie et un utilisateur crée bien la tâche et la renvoie en réponse.
- `POST_taches_echec.png` : Une requête `POST` envoyée sans titre est refusée avec le message " Champs manquants ".
- `PUT_taches.png` : Une requête `PUT` sur la tâche 11 pour passer `terminee` à `true` renvoie un statut 200 et le message " Tâche mise à jour ".
- `GET_new_Tache.png` : Un `GET` sur cette même tâche 11 après modification confirme que `terminee` vaut désormais 1.
- `Delete_tache.png` : Une requête `DELETE` sur la tâche 11 renvoie un statut 200 avec " Tâche supprimée ".
- `GET_tache_delete.png` : Un dernier `GET` sur la tâche 11 renvoie une erreur 404, prouvant qu'elle a bien été retirée.

## Application mobile et vérifications MySQL

- `Mobile_Chargement.png` : Écran d'accueil pendant la requête vers l'API, avec l'indicateur de chargement et la mention " Chargement des tâches… ".
- `Mobile_Erreur.png` : Comportement de l'écran d'accueil lorsque l'API ne répond pas : le message " Impossible de joindre le serveur " s'affiche avec un bouton " Réessayer ".
- `Mobile_liste.png` : Écran d'accueil une fois les données chargées, affichant les 9 tâches initialement présentes en base.
- `Mobile_Ajout.png` : Formulaire d'ajout complété avec le titre " Création design nouveau site " dans la catégorie Design.
- `Mobile_new_liste.png` : Retour sur l'écran d'accueil après validation : la nouvelle tâche apparaît bien en bas de la liste.
- `Mobile_GET_Mysql.png` : Vérification par un "Select" dans MySQL Workbench confirmant la présence de cette nouvelle tâche en base.
- `Mobile_tache_termine.png` : Écran de détail après un appui sur le bouton de changement d'état : la tâche passe à " Terminée " et le bouton propose maintenant " Remettre à faire ".
- `Mobile_Update_Mysql.png` : Le même "Select" dans MySQL Workbench montre que la colonne `terminee` vaut bien 1 pour la tâche 12.
- `Mobile_Supp.png` : Bas de la liste après appui sur " Supprimer " : la tâche nouvellement créée a disparu et la dernière de la liste redevient " Tester sur téléphone ".
- `Mobile_DELETE_Mysql.png` : Dernière vérification via "Select" : la table ne compte de nouveau que 9 tâches, la numéro 12 ayant bien été supprimée.