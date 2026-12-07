-- Jeu de données pour la démonstration (TP6)
-- À exécuter après schema.sql et migration_tp5.sql.
-- Attention : vide les tables utilisateurs, categories et taches avant de les remplir.
-- Mot de passe des deux comptes : TaskFlow2026 (stocké haché avec bcrypt)

USE taskflow;

DELETE FROM taches;
DELETE FROM utilisateurs;
DELETE FROM categories;

INSERT INTO utilisateurs (id, nom, email, mot_de_passe, date_creation) VALUES
    (1, 'Evan Zucchiatti', 'evanzucchiatti@gmail.com', '$2b$10$gSXv8CVTD5NqGA79ci4QJus9iZsM3Qm1KW6Gh/39Fc4Fe8k1PtoIi', '2026-11-16 08:30:00'),
    (2, 'Jack Doe',        'jack.doe@gmail.com',       '$2b$10$03kbNcUBUoGKkr3bd5eLE.Tbp3iSrcTI6cGOQEURNGPptjoRTTH76', '2026-11-16 08:45:00');

INSERT INTO categories (id, nom, couleur) VALUES
    (1, 'Design', '#E91E63'),
    (2, 'Dev',    '#71D2E3'),
    (3, 'Setup',  '#FF9800'),
    (4, 'QA',     '#4CAF50');

INSERT INTO taches (id, titre, description, terminee, date_creation, utilisateur_id, categorie_id, adresse, latitude, longitude, date_echeance) VALUES
    -- Evan
    (1,  'Maquettes connexion et profil',     'Écrans de connexion, d''inscription et de profil, avec les messages d''erreur.',        1, '2026-11-16 09:12:00', 1, 1, NULL, NULL, NULL, NULL),
    (2,  'Hacher les mots de passe existants', 'Passer les comptes déjà en base en bcrypt avec le script de l''API.',                   1, '2026-11-18 14:05:00', 1, 2, NULL, NULL, NULL, NULL),
    (3,  'Protéger les routes des tâches',    'Middleware JWT sur /api/taches et filtre sur utilisateur_id dans chaque requête.',      1, '2026-11-20 10:40:00', 1, 2, NULL, NULL, NULL, NULL),
    (4,  'Point d''avancement avec Jack',      'Relire ensemble la collection Postman et le README de l''API.',                         0, '2026-12-02 18:20:00', 1, NULL, 'Place du Capitole, 31000 Toulouse', 43.6044622, 1.4442469, '2026-12-11 12:30:00'),
    (5,  'Tester sur un deuxième téléphone',  'Même compte sur deux appareils : une tâche cochée sur l''un doit l''être sur l''autre.',  0, '2026-12-03 09:00:00', 1, 4, NULL, NULL, NULL, '2026-12-15 14:00:00'),
    (6,  'Icône et écran de démarrage',       'Exporter l''icône en 1024 px et choisir la couleur de fond du splash.',                  0, '2026-12-04 11:30:00', 1, 1, NULL, NULL, NULL, '2026-12-18 18:00:00'),
    (7,  'Vérifier la déconnexion',           'Le token doit disparaître du téléphone et les rappels programmés être annulés.',        0, '2026-12-05 16:15:00', 1, 4, NULL, NULL, NULL, NULL),
    (8,  'Mettre à jour le SDK Expo',         'Lancer npx expo install --check et relire les changements d''expo-router.',             0, '2026-12-05 16:40:00', 1, 3, NULL, NULL, NULL, '2027-01-08 10:00:00'),
    -- Jack
    (9,  'Collection Postman',                'Inscription, connexion et appels des routes protégées avec et sans token.',             1, '2026-11-17 10:00:00', 2, 4, NULL, NULL, NULL, NULL),
    (10, 'Compléter .env.example',            'Ajouter JWT_SECRET et la commande pour en générer un.',                                 1, '2026-11-19 15:30:00', 2, 3, NULL, NULL, NULL, NULL),
    (11, 'Documenter les endpoints',          'Routes, codes de retour et messages d''erreur dans le README de l''API.',               0, '2026-12-01 09:45:00', 2, 2, NULL, NULL, NULL, '2026-12-16 17:00:00'),
    (12, 'Tester l''accès entre comptes',      'Un compte ne doit ni voir ni modifier les tâches d''un autre (réponse 404).',            0, '2026-12-04 14:10:00', 2, 4, NULL, NULL, NULL, NULL);

ALTER TABLE utilisateurs AUTO_INCREMENT = 3;
ALTER TABLE taches AUTO_INCREMENT = 13;
