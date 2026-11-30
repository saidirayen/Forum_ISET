SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS forum_iset CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE forum_iset;

CREATE TABLE IF NOT EXISTS matricules (
    id INT NOT NULL AUTO_INCREMENT,
    numero VARCHAR(30) NOT NULL,
    email VARCHAR(255) NOT NULL,
    utilise BIT(1) NOT NULL DEFAULT b'0',
    PRIMARY KEY (id),
    UNIQUE KEY uk_matricules_numero (numero),
    UNIQUE KEY uk_matricules_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS users (
    type VARCHAR(31) NOT NULL,
    id INT NOT NULL AUTO_INCREMENT,
    derniere_connexion DATETIME(6) DEFAULT NULL,
    email VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    statut ENUM('ACTIF', 'BANNI', 'EN_ATTENTE', 'INACTIF') NOT NULL,
    matricule_id INT DEFAULT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_users_email (email),
    UNIQUE KEY uk_users_matricule (matricule_id),
    CONSTRAINT fk_users_matricule FOREIGN KEY (matricule_id) REFERENCES matricules (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS publications (
    id INT NOT NULL AUTO_INCREMENT,
    titre VARCHAR(200) NOT NULL,
    contenu VARCHAR(5000) NOT NULL,
    date_publication DATETIME(6) NOT NULL,
    auteur_id INT NOT NULL,
    PRIMARY KEY (id),
    KEY idx_publications_auteur (auteur_id),
    CONSTRAINT fk_publications_auteur FOREIGN KEY (auteur_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS commentaires (
    id INT NOT NULL AUTO_INCREMENT,
    contenu VARCHAR(1000) NOT NULL,
    date_commentaire DATETIME(6) NOT NULL,
    auteur_id INT NOT NULL,
    publication_id INT NOT NULL,
    PRIMARY KEY (id),
    KEY idx_commentaires_auteur (auteur_id),
    KEY idx_commentaires_publication (publication_id),
    CONSTRAINT fk_commentaires_auteur FOREIGN KEY (auteur_id) REFERENCES users (id),
    CONSTRAINT fk_commentaires_publication FOREIGN KEY (publication_id) REFERENCES publications (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS annonces (
    id INT NOT NULL AUTO_INCREMENT,
    titre VARCHAR(200) NOT NULL,
    contenu VARCHAR(5000) NOT NULL,
    date_creation DATETIME(6) NOT NULL,
    auteur_id INT NOT NULL,
    PRIMARY KEY (id),
    KEY idx_annonces_auteur (auteur_id),
    CONSTRAINT fk_annonces_auteur FOREIGN KEY (auteur_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO matricules (numero, email, utilise) VALUES
('ISET26001', 'rayensaidi@gmail.com', 0),
('ISET26002', 'amine@gmail.com', 0),
('ISET26003', 'ayoub@gmail.com', 0),
('ISET26004', 'radhouen@gmail.com', 0),
('ISET26005', 'sami@gmail.com', 0),
('ISET26006', 'yasmine@gmail.com', 0),
('ISET26007', 'nour@gmail.com', 0),
('ISET26008', 'aziz@gmail.com', 0),
('ISET26009', 'ines@gmail.com', 0),
('ISET26010', 'oussama@gmail.com', 0),
('ISET26011', 'sarra@gmail.com', 0),
('ISET26012', 'wassim@gmail.com', 0),
('ISET26013', 'eya@gmail.com', 0),
('ISET26014', 'khalil@gmail.com', 0),
('ISET26015', 'maryem@gmail.com', 0),
('ISET26016', 'firas@gmail.com', 0),
('ISET26017', 'rim@gmail.com', 0),
('ISET26018', 'hedi@gmail.com', 0),
('ISET26019', 'lina@gmail.com', 0),
('ISET26020', 'anis@gmail.com', 0);

UPDATE publications
SET contenu = 'Introduction à Spring Boot : configuration, injection de dépendances et premiers contrôleurs REST.'
WHERE contenu = 'Introduction a Spring Boot : configuration, injection de dependances et premiers controleurs REST.';

UPDATE publications
SET titre = 'TP bases de données',
    contenu = 'TP sur les jointures SQL et la modélisation relationnelle. Rendus attendus la semaine prochaine.'
WHERE titre = 'TP bases de donnees';

UPDATE publications
SET contenu = 'L''examen de SOA aura lieu prochainement. La date exacte sera publiée cette semaine.'
WHERE contenu = 'L''examen de SOA aura lieu prochainement. La date exacte sera publiee cette semaine.';

UPDATE publications
SET titre = 'Résumé sécurité',
    contenu = 'Résumé du cours sur Spring Security : authentification par session, BCrypt et contrôle des rôles.'
WHERE titre = 'Resume securite';

UPDATE publications
SET contenu = 'Atelier pratique sur Git : branches, fusion et résolution de conflits.'
WHERE contenu = 'Atelier pratique sur Git : branches, fusion et resolution de conflits.';

UPDATE publications
SET contenu = 'Présentation du projet SOA : architecture, API REST et livrables attendus.'
WHERE contenu = 'Presentation du projet SOA : architecture, API REST et livrables attendus.';

UPDATE commentaires
SET contenu = 'Merci pour ce cours très clair.'
WHERE contenu = 'Merci pour ce cours tres clair.';

UPDATE commentaires
SET contenu = 'Merci pour l''information.'
WHERE contenu = 'Merci pour l''information.';

UPDATE commentaires
SET contenu = 'Est-ce que l''examen sera sur papier ?'
WHERE contenu = 'Est-ce que l''examen sera sur papier ?';

UPDATE annonces
SET contenu = 'Les soutenances auront lieu du 20 au 25 mai. Consultez le tableau affiché au département.'
WHERE contenu = 'Les soutenances auront lieu du 20 au 25 mai. Consultez le tableau affiche au departement.';

UPDATE annonces
SET contenu = 'Le projet SOA doit être rendu avant le 15 mai. Merci de respecter le format demandé.'
WHERE contenu = 'Le projet SOA doit etre rendu avant le 15 mai. Merci de respecter le format demande.';

UPDATE annonces
SET contenu = 'Un atelier Docker est prévu jeudi prochain en salle lab 2.'
WHERE contenu = 'Un atelier Docker est prevu jeudi prochain en salle lab 2.';
