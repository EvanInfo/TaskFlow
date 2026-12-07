USE taskflow;

-- Mots de passe hachés avec bcrypt (TP6), jamais en clair. Mot de passe de test des deux comptes : test
INSERT INTO utilisateurs (id, nom, email, mot_de_passe, date_creation) VALUES
    (1, 'Evan Zucchiatti', 'evanzucchiatti@gmail.com', '$2b$10$nkxvkZM2JWmGH2vrjSYAc.0OJY9CXE6OZsGNDsnUvnollsQvWT0tG', '2026-09-01 08:30:00'),
    (2, 'Jack Doe',  'jack.doe@gmail.com',  '$2b$10$K2p70aP9hKM3IhPold/YceCPH9E6TzGa4eAu31tG4GKDANlurvzt.', '2026-09-01 08:45:00');

INSERT INTO categories (id, nom, couleur) VALUES
    (1, 'Design', '#E91E63'),
    (2, 'Dev',    '#71D2E3'),
    (3, 'Setup',  '#FF9800'),
    (4, 'QA',     '#4CAF50');

INSERT INTO taches (id, titre, description, terminee, date_creation, utilisateur_id, categorie_id) VALUES
    (1,  'Créer la maquette',           'Maquette des écrans principaux de TaskFlow.',          1, '2026-09-02 09:00:00', 1, 1),
    (2,  'Choisir la palette de couleurs', 'Définir les couleurs de fond, d''accent et de texte.', 1, '2026-09-02 14:20:00', 1, 1),
    (3,  'Installer Expo',              'Créer le projet Expo et lancer le serveur de dev.',    1, '2026-09-03 10:15:00', 1, 3),
    (4,  'Configurer Git et le dépôt',  'Créer le dépôt GitHub, la branche et les tags.',       1, '2026-09-03 16:40:00', 2, 3),
    (5,  'Composant TacheCard',         'Carte réutilisable : titre, catégorie, statut.',       0, '2026-09-08 09:30:00', 1, 2),
    (6,  'Écran d''accueil',            'Liste des tâches avec FlatList.',                      0, '2026-09-09 11:00:00', 1, 2),
    (7,  'Configurer la navigation',    'Navigation Stack + Tab avec Expo Router.',             0, '2026-09-10 15:10:00', 2, 2),
    (8,  'Gérer le state des tâches',   'Ajout, bascule et suppression avec useState.',         1, '2026-09-11 10:00:00', 2, 2),
    (9,  'Tester sur téléphone',        'Vérifier l''app sur un vrai appareil via Expo Go.',    0, '2026-09-12 17:25:00', 1, 4),
    (10, 'Tâche obsolète à supprimer',  'Tâche de test, servira pour l''exercice DELETE.',      0, '2026-09-13 08:05:00', 2, 4);
