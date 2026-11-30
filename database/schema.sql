CREATE DATABASE IF NOT EXISTS taskflow
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE taskflow;

DROP TABLE IF EXISTS taches;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS utilisateurs;

CREATE TABLE utilisateurs (
    id            INT           NOT NULL AUTO_INCREMENT,
    nom           VARCHAR(100)  NOT NULL,
    email         VARCHAR(150)  NOT NULL,
    mot_de_passe  VARCHAR(255)  NOT NULL,
    date_creation DATETIME      DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_utilisateurs_email (email)
) ENGINE=InnoDB;

CREATE TABLE categories (
    id       INT          NOT NULL AUTO_INCREMENT,
    nom      VARCHAR(50)  NOT NULL,
    couleur  VARCHAR(7)   DEFAULT NULL,
    PRIMARY KEY (id)
) ENGINE=InnoDB;

CREATE TABLE taches (
    id             INT           NOT NULL AUTO_INCREMENT,
    titre          VARCHAR(200)  NOT NULL,
    description    TEXT,
    terminee       BOOLEAN       DEFAULT 0,
    date_creation  DATETIME      DEFAULT CURRENT_TIMESTAMP,
    utilisateur_id INT           NOT NULL,
    categorie_id   INT           DEFAULT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_taches_utilisateur
        FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs (id)
        ON DELETE CASCADE,
    CONSTRAINT fk_taches_categorie
        FOREIGN KEY (categorie_id) REFERENCES categories (id)
        ON DELETE SET NULL
) ENGINE=InnoDB;
