-- TP5 : lieu, photo et échéance sur les tâches
-- À exécuter une seule fois sur la base taskflow (après schema.sql et data.sql)

USE taskflow;

ALTER TABLE taches
    ADD COLUMN latitude      DECIMAL(10,7) DEFAULT NULL,
    ADD COLUMN longitude     DECIMAL(10,7) DEFAULT NULL,
    ADD COLUMN adresse       VARCHAR(255)  DEFAULT NULL,
    ADD COLUMN photo_url     VARCHAR(255)  DEFAULT NULL,
    ADD COLUMN date_echeance DATETIME      DEFAULT NULL;

DESCRIBE taches;
