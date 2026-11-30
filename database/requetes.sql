
-- TaskFlow - TP3 - requetes.sql
-- Les 10 requêtes demandées, dans l'ordre de l'énoncé.
-- Les captures d'écran du résultat de chaque requête sont dans le
-- dossier images/ (à côté de ce fichier)
-- chaque requête indique la capture correspondante sur la ligne "Capture : ...".

USE taskflow;


-- Vérification préalable : la structure doit correspondre à l'énoncé

-- Capture : images/Tables.png 
SHOW TABLES;
-- Capture : images/Describes.png 
DESCRIBE taches;


-- PARTIE 3 - Requêtes de lecture


--  Toutes les tâches non terminées, de la plus récente à la plus ancienne.
--     terminee = 0 filtre les tâches à faire ; DESC = ordre décroissant.
--     Capture : images/Partie3_Q1.png
SELECT id, titre, terminee, date_creation
FROM taches
WHERE terminee = 0
ORDER BY date_creation DESC;

--  Titre de chaque tâche avec le nom de sa catégorie (JOIN).
--     JOIN (= INNER JOIN) : ne garde que les tâches qui ont une catégorie.
--     Capture : images/Partie3_Q2.png
SELECT t.titre, c.nom AS categorie
FROM taches t
JOIN categories c ON t.categorie_id = c.id
ORDER BY t.id;

-- Titre de chaque tâche avec sa catégorie ET son utilisateur (double JOIN).
--     Capture : images/Partie3_Q3.png
SELECT t.titre, c.nom AS categorie, u.nom AS utilisateur
FROM taches t
JOIN categories   c ON t.categorie_id   = c.id
JOIN utilisateurs u ON t.utilisateur_id = u.id
ORDER BY t.id;

--     Recherche des tâches dont le titre contient un mot donné ($Composant%).
--     Capture : images/Partie3_Q4.png
SELECT id, titre
FROM taches
WHERE titre LIKE '%Composant%';



-- PARTIE 4 - Requêtes d'agrégation


--  Nombre total de tâches par catégorie (GROUP BY + COUNT).
--     Capture : images/Partie4_Q1.png
SELECT c.nom, COUNT(*) AS nombre_taches
FROM taches t
JOIN categories c ON t.categorie_id = c.id
GROUP BY c.id, c.nom
ORDER BY nombre_taches DESC, c.nom;

-- Nombre de tâches par utilisateur.
--     Capture : images/Partie4_Q2.png
SELECT u.nom AS utilisateur, COUNT(*) AS nombre_taches
FROM taches t
JOIN utilisateurs u ON t.utilisateur_id = u.id
GROUP BY u.id, u.nom
ORDER BY nombre_taches DESC;

--     Rechercher des catégories ayant STRICTEMENT plus de 2 tâches (HAVING).
--     Capture : images/Partie4_Q3.png
SELECT c.nom, COUNT(*) AS nombre_taches
FROM taches t
JOIN categories c ON t.categorie_id = c.id
GROUP BY c.id, c.nom
HAVING COUNT(*) > 2;



-- PARTIE 5 - Mises à jour et suppressions (modifient la base)


--     Marquer une tâche comme terminée.
--     Avant (capture : images/Partie5_Q1Avant.png) :
SELECT id, titre, terminee FROM taches WHERE id = 5;
UPDATE taches
SET terminee = 1
WHERE id = 5;
--     Après (capture : images/Partie5_Q1Après.png) :
SELECT id, titre, terminee FROM taches WHERE id = 5;

--  Supprimer une tâche précise, après vérification par un SELECT.
--  Étape 1 : vérifier que la condition vise bien UNE seule ligne, la bonne.
--  Capture : images/Partie5_Q2Avant.png
SELECT id, titre, utilisateur_id, categorie_id
FROM taches
WHERE id = 10;
--     Étape 2 : supprimer avec exactement la même condition.
--     Capture des étapes 2 et 3 : images/Partie5_Q2Apres.png
DELETE FROM taches
WHERE id = 10;
--     Étape 3 : contrôler que la ligne a disparu.
SELECT COUNT(*) AS lignes_restantes
FROM taches
WHERE id = 10;

-- Ajouter la colonne priorite (VARCHAR, défaut 'normale').
-- Capture: images/Partie5_Q3.png
ALTER TABLE taches
    ADD COLUMN priorite VARCHAR(20) DEFAULT 'normale';
--      Contrôles : nouvelle structure, puis valeurs des lignes existantes.
DESCRIBE taches;
SELECT id, titre, priorite FROM taches ORDER BY id;
