-- ======================================
-- Zarao — Schéma de la base PostgreSQL
-- Exécuté par Docker au premier démarrage
--
-- ⚠️ Le schéma est géré par CE script : la table `migrations` est pré-remplie,
--    donc `php artisan migrate` est un no-op. Éviter `php artisan migrate:fresh`
--    (il recréerait un schéma différent via la migration consolidée).
-- ======================================

-- ==========================
-- ENUMS
-- ==========================
CREATE TYPE role_user AS ENUM ('MEMBRE', 'ADMIN');

CREATE TYPE niveau_competence AS ENUM ('DEBUTANT', 'INTERMEDIAIRE', 'EXPERT');

CREATE TYPE type_competence AS ENUM ('OFFRE', 'DEMANDE');

CREATE TYPE statut_besoin AS ENUM ('EN_ATTENTE', 'SATISFAIT', 'ANNULE');

-- NB : l'ordre des valeurs ci-dessous est l'ordre LOGIQUE du cycle d'échange
-- (en_attente → accepte → planifie → en_cours → termine). Sur une base déjà
-- existante, l'extension se fait via ALTER TYPE ADD VALUE (valeurs ajoutées en
-- fin de liste) : l'ordre de tri diffère alors légèrement, sans impact
-- fonctionnel (aucune requête ne trie par statut).
CREATE TYPE statut_echange AS ENUM ('EN_ATTENTE', 'ACCEPTE', 'PLANIFIE', 'EN_COURS', 'TERMINE', 'REFUSE', 'ANNULE');

-- ==========================
-- TABLE UTILISATEURS
-- ==========================
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    photo_url TEXT,
    biographie TEXT,
    role role_user DEFAULT 'MEMBRE',
    email_verified_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================
-- TABLE CATEGORIES
-- ==========================
CREATE TABLE categories (
    id BIGSERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================
-- TABLE COMPETENCES (skills)
-- ==========================
CREATE TABLE skills (
    id BIGSERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    niveau niveau_competence NOT NULL,
    type type_competence NOT NULL,
    user_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_skill_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_skill_category FOREIGN KEY (category_id) REFERENCES categories (id)
);

-- ==========================
-- BESOINS D'APPRENTISSAGE
-- ==========================
CREATE TABLE learning_needs (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    skill_id BIGINT NOT NULL,
    objectif TEXT,
    statut statut_besoin DEFAULT 'EN_ATTENTE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id) REFERENCES skills (id)
);

-- ==========================
-- ECHANGES DE COMPETENCES
-- ==========================
CREATE TABLE exchanges (
    id BIGSERIAL PRIMARY KEY,
    requester_id BIGINT NOT NULL,
    expert_id BIGINT NOT NULL,
    skill_id BIGINT NOT NULL,
    date_echange DATE,
    statut statut_echange DEFAULT 'EN_ATTENTE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (requester_id) REFERENCES users (id),
    FOREIGN KEY (expert_id) REFERENCES users (id),
    FOREIGN KEY (skill_id) REFERENCES skills (id)
);

-- ==========================
-- PHOTOS DES ECHANGES
-- ==========================
CREATE TABLE exchange_images (
    id BIGSERIAL PRIMARY KEY,
    exchange_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    image_url TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (exchange_id) REFERENCES exchanges (id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users (id)
);

-- ==========================
-- MESSAGERIE
-- ==========================
CREATE TABLE messages (
    id BIGSERIAL PRIMARY KEY,
    sender_id BIGINT NOT NULL,
    receiver_id BIGINT NOT NULL,
    contenu TEXT NOT NULL,
    lu BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sender_id) REFERENCES users (id),
    FOREIGN KEY (receiver_id) REFERENCES users (id)
);

-- ==========================
-- AVIS / REPUTATION
-- ==========================
CREATE TABLE reviews (
    id BIGSERIAL PRIMARY KEY,
    exchange_id BIGINT NOT NULL,
    auteur_id BIGINT NOT NULL,
    note INTEGER CHECK (note BETWEEN 1 AND 5),
    commentaire TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (exchange_id) REFERENCES exchanges (id) ON DELETE CASCADE,
    FOREIGN KEY (auteur_id) REFERENCES users (id)
);

-- ==========================
-- NOTIFICATIONS
-- ==========================
CREATE TABLE notifications (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    message TEXT NOT NULL,
    lu BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

-- ==========================
-- DEMANDES D'ECHANGE (app)
-- ==========================
CREATE TABLE demandes_echange (
    id BIGSERIAL PRIMARY KEY,
    demandeur_id BIGINT NOT NULL,
    expert_id BIGINT NOT NULL,
    competence_id BIGINT NOT NULL,
    message TEXT,
    date_proposee DATE,
    statut VARCHAR(50) DEFAULT 'en_attente',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (demandeur_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (expert_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (competence_id) REFERENCES skills (id) ON DELETE CASCADE
);

-- ==========================
-- FAVORIS (app)
-- ==========================
CREATE TABLE favoris (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    expert_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (expert_id) REFERENCES users (id) ON DELETE CASCADE,
    UNIQUE (user_id, expert_id)
);

-- ==========================
-- DISPONIBILITES (app)
-- ==========================
CREATE TABLE disponibilites (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    jour VARCHAR(50) NOT NULL,
    creneaux JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

-- ==========================
-- TABLES SYSTEME LARAVEL
-- (sessions / cache / jobs — pilotes configurés sur "database")
-- ==========================
CREATE TABLE sessions (
    id VARCHAR(255) PRIMARY KEY,
    user_id BIGINT NULL,
    ip_address VARCHAR(45) NULL,
    user_agent TEXT NULL,
    payload TEXT NOT NULL,
    last_activity INTEGER NOT NULL
);

CREATE INDEX sessions_user_id_index ON sessions (user_id);
CREATE INDEX sessions_last_activity_index ON sessions (last_activity);

CREATE TABLE cache (
    key VARCHAR(255) PRIMARY KEY,
    value TEXT NOT NULL,
    expiration INTEGER NOT NULL
);

CREATE TABLE cache_locks (
    key VARCHAR(255) PRIMARY KEY,
    owner VARCHAR(255) NOT NULL,
    expiration INTEGER NOT NULL
);

CREATE TABLE jobs (
    id BIGSERIAL PRIMARY KEY,
    queue VARCHAR(255) NOT NULL,
    payload TEXT NOT NULL,
    attempts SMALLINT NOT NULL,
    reserved_at INTEGER NULL,
    available_at INTEGER NOT NULL,
    created_at INTEGER NOT NULL
);

CREATE INDEX jobs_queue_index ON jobs (queue);

CREATE TABLE job_batches (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    total_jobs INTEGER NOT NULL,
    pending_jobs INTEGER NOT NULL,
    failed_jobs INTEGER NOT NULL,
    failed_job_ids TEXT NOT NULL,
    options TEXT NULL,
    cancelled_at INTEGER NULL,
    created_at INTEGER NOT NULL,
    finished_at INTEGER NULL
);

CREATE TABLE failed_jobs (
    id BIGSERIAL PRIMARY KEY,
    uuid VARCHAR(255) NOT NULL,
    connection TEXT NOT NULL,
    queue TEXT NOT NULL,
    payload TEXT NOT NULL,
    exception TEXT NOT NULL,
    failed_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX failed_jobs_uuid_unique ON failed_jobs (uuid);

-- ==========================
-- TOKENS SANCTUM (auth API)
-- ==========================
CREATE TABLE personal_access_tokens (
    id BIGSERIAL PRIMARY KEY,
    tokenable_type VARCHAR(255) NOT NULL,
    tokenable_id BIGINT NOT NULL,
    name TEXT NOT NULL,
    token VARCHAR(64) UNIQUE NOT NULL,
    abilities TEXT NULL,
    last_used_at TIMESTAMP NULL,
    expires_at TIMESTAMP NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL
);

CREATE INDEX personal_access_tokens_tokenable_type_tokenable_id_index
    ON personal_access_tokens (tokenable_type, tokenable_id);
CREATE INDEX personal_access_tokens_expires_at_index
    ON personal_access_tokens (expires_at);

-- ==========================
-- RESET DE MOT DE PASSE
-- ==========================
CREATE TABLE password_reset_tokens (
    email VARCHAR(150) PRIMARY KEY,
    token VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NULL
);

-- ==========================
-- FIL D'ACTUALITÉ (réseau)
-- ==========================
CREATE TABLE publications (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    contenu TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

-- Réactions « encourager » / « adorer » :
-- une seule réaction par utilisateur et par publication.
CREATE TABLE publication_reactions (
    id BIGSERIAL PRIMARY KEY,
    publication_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    type_reaction VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (publication_id) REFERENCES publications (id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    UNIQUE (publication_id, user_id)
);

CREATE TABLE publication_comments (
    id BIGSERIAL PRIMARY KEY,
    publication_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    contenu TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (publication_id) REFERENCES publications (id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

-- ==========================
-- TABLE DES MIGRATIONS LARAVEL
-- Pré-remplie pour que `php artisan migrate` soit un no-op
-- (le schéma est géré par ce script)
-- ==========================
CREATE TABLE migrations (
    id SERIAL PRIMARY KEY,
    migration VARCHAR(255) NOT NULL,
    batch INTEGER NOT NULL
);

INSERT INTO migrations (migration, batch) VALUES
('0001_01_01_000000_create_all_tables', 1),
('2019_12_14_000001_create_personal_access_tokens_table', 1),
('2026_08_01_000001_create_demandes_echange_table', 2),
('2026_08_01_000002_create_favoris_table', 2),
('2026_08_01_000003_create_disponibilites_table', 2),
('2026_08_10_000001_create_publications_tables', 2);

-- ==========================
-- INDEX POUR RECHERCHE RAPIDE
-- ==========================
CREATE INDEX idx_skill_name ON skills (nom);
CREATE INDEX idx_skill_category ON skills (category_id);
CREATE INDEX idx_message_receiver ON messages (receiver_id);
CREATE INDEX idx_exchange_status ON exchanges (statut);

-- ======================================
-- DONNEES DE DEMO
-- (mot de passe de tous les comptes : password)
-- Photos de profil : portraits libres randomuser.me (open source).
-- Galerie : photos Unsplash (licence libre d'usage).
-- ======================================

-- ---- Utilisateurs (10) ----
INSERT INTO users (id, nom, prenom, email, password, photo_url, biographie, role, created_at, updated_at) VALUES
(1, 'Zarao', 'Admin', 'admin@zarao.fr', '$2y$10$tWvW/JUOXbESuQHwlNtO1uq/PCh.hsJv53pf/iSrNGTYJGrJ2Pyey', 'https://randomuser.me/api/portraits/men/86.jpg', 'Administrateur de la plateforme Zarao.', 'ADMIN', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(2, 'Rakoto', 'Mialy', 'mialy@zarao.fr', '$2y$10$tWvW/JUOXbESuQHwlNtO1uq/PCh.hsJv53pf/iSrNGTYJGrJ2Pyey', 'https://randomuser.me/api/portraits/women/44.jpg', 'Développeuse web passionnée (Laravel, React, PHP). J''adore transmettre et apprendre en continu.', 'MEMBRE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(3, 'Rasoa', 'Hery', 'hery@zarao.fr', '$2y$10$tWvW/JUOXbESuQHwlNtO1uq/PCh.hsJv53pf/iSrNGTYJGrJ2Pyey', 'https://randomuser.me/api/portraits/men/32.jpg', 'Data scientist, disponible pour des sessions Python, machine learning et data science.', 'MEMBRE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(4, 'Andrianarivo', 'Lala', 'lala@zarao.fr', '$2y$10$tWvW/JUOXbESuQHwlNtO1uq/PCh.hsJv53pf/iSrNGTYJGrJ2Pyey', 'https://randomuser.me/api/portraits/women/68.jpg', 'Designer UI/UX : Figma, Photoshop, design system. Je vous aide à rendre vos projets magnifiques.', 'MEMBRE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(5, 'Ravelojaona', 'Tovo', 'tovo@zarao.fr', '$2y$10$tWvW/JUOXbESuQHwlNtO1uq/PCh.hsJv53pf/iSrNGTYJGrJ2Pyey', 'https://randomuser.me/api/portraits/men/75.jpg', 'Développeur mobile React Native et Flutter, 8 ans d''expérience.', 'MEMBRE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(6, 'Ramanantsoa', 'Fanja', 'fanja@zarao.fr', '$2y$10$tWvW/JUOXbESuQHwlNtO1uq/PCh.hsJv53pf/iSrNGTYJGrJ2Pyey', 'https://randomuser.me/api/portraits/women/65.jpg', 'Professeure d''anglais certifiée, 12 ans d''enseignement. Conversation, grammaire, TOEIC.', 'MEMBRE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(7, 'Rajaonarison', 'Naina', 'naina@zarao.fr', '$2y$10$tWvW/JUOXbESuQHwlNtO1uq/PCh.hsJv53pf/iSrNGTYJGrJ2Pyey', 'https://randomuser.me/api/portraits/men/11.jpg', 'Photographe et monteur vidéo. Je partage mes techniques de retouche et de montage.', 'MEMBRE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(8, 'Rabe', 'Voahangy', 'voahangy@zarao.fr', '$2y$10$tWvW/JUOXbESuQHwlNtO1uq/PCh.hsJv53pf/iSrNGTYJGrJ2Pyey', 'https://randomuser.me/api/portraits/women/47.jpg', 'Consultante marketing digital : SEO, réseaux sociaux, stratégie de contenu.', 'MEMBRE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(9, 'Rakotomalala', 'Rija', 'rija@zarao.fr', '$2y$10$tWvW/JUOXbESuQHwlNtO1uq/PCh.hsJv53pf/iSrNGTYJGrJ2Pyey', 'https://randomuser.me/api/portraits/men/85.jpg', 'Développeur backend Symfony/Laravel, fan de Docker et d''architecture propre.', 'MEMBRE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(10, 'Heriniaina', 'Mirana', 'mirana@zarao.fr', '$2y$10$tWvW/JUOXbESuQHwlNtO1uq/PCh.hsJv53pf/iSrNGTYJGrJ2Pyey', 'https://randomuser.me/api/portraits/women/57.jpg', 'Data analyst : SQL, Power BI, Excel. Je rends les données accessibles à tous.', 'MEMBRE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ---- Catégories (6) ----
INSERT INTO categories (id, nom, description, created_at) VALUES
(1, 'Développement Web', 'Création de sites et applications web.', CURRENT_TIMESTAMP),
(2, 'Design & Créatif', 'UI/UX, graphisme, montage vidéo.', CURRENT_TIMESTAMP),
(3, 'Data & IA', 'Analyse de données, machine learning.', CURRENT_TIMESTAMP),
(4, 'Langues', 'Anglais, français, espagnol.', CURRENT_TIMESTAMP),
(5, 'Business & Marketing', 'Marketing digital, SEO, gestion de projet.', CURRENT_TIMESTAMP),
(6, 'Audio & Vidéo', 'Photographie, montage vidéo, production.', CURRENT_TIMESTAMP);

-- ---- Compétences (32) : mix OFFRE/DEMANDE, tous niveaux ----
INSERT INTO skills (id, nom, niveau, type, user_id, category_id, created_at) VALUES
-- Mialy (2)
(1, 'Laravel', 'EXPERT', 'OFFRE', 2, 1, CURRENT_TIMESTAMP),
(2, 'React', 'INTERMEDIAIRE', 'OFFRE', 2, 1, CURRENT_TIMESTAMP),
(3, 'PHP', 'EXPERT', 'OFFRE', 2, 1, CURRENT_TIMESTAMP),
(4, 'UI Design', 'DEBUTANT', 'DEMANDE', 2, 2, CURRENT_TIMESTAMP),
-- Hery (3)
(5, 'Python', 'EXPERT', 'OFFRE', 3, 3, CURRENT_TIMESTAMP),
(6, 'Data Science', 'INTERMEDIAIRE', 'OFFRE', 3, 3, CURRENT_TIMESTAMP),
(7, 'Machine Learning', 'INTERMEDIAIRE', 'OFFRE', 3, 3, CURRENT_TIMESTAMP),
(8, 'Anglais', 'DEBUTANT', 'DEMANDE', 3, 4, CURRENT_TIMESTAMP),
-- Lala (4)
(9, 'UI Design', 'EXPERT', 'OFFRE', 4, 2, CURRENT_TIMESTAMP),
(10, 'Figma', 'EXPERT', 'OFFRE', 4, 2, CURRENT_TIMESTAMP),
(11, 'Photoshop', 'INTERMEDIAIRE', 'OFFRE', 4, 2, CURRENT_TIMESTAMP),
(12, 'React', 'DEBUTANT', 'DEMANDE', 4, 1, CURRENT_TIMESTAMP),
-- Tovo (5)
(13, 'React Native', 'EXPERT', 'OFFRE', 5, 1, CURRENT_TIMESTAMP),
(14, 'Flutter', 'INTERMEDIAIRE', 'OFFRE', 5, 1, CURRENT_TIMESTAMP),
(15, 'JavaScript', 'EXPERT', 'OFFRE', 5, 1, CURRENT_TIMESTAMP),
(16, 'Photographie', 'DEBUTANT', 'DEMANDE', 5, 6, CURRENT_TIMESTAMP),
-- Fanja (6)
(17, 'Anglais', 'EXPERT', 'OFFRE', 6, 4, CURRENT_TIMESTAMP),
(18, 'Français', 'INTERMEDIAIRE', 'OFFRE', 6, 4, CURRENT_TIMESTAMP),
(19, 'Espagnol', 'INTERMEDIAIRE', 'OFFRE', 6, 4, CURRENT_TIMESTAMP),
(20, 'Python', 'DEBUTANT', 'DEMANDE', 6, 3, CURRENT_TIMESTAMP),
-- Naina (7)
(21, 'Photographie', 'EXPERT', 'OFFRE', 7, 6, CURRENT_TIMESTAMP),
(22, 'Montage Vidéo', 'EXPERT', 'OFFRE', 7, 6, CURRENT_TIMESTAMP),
(23, 'Photoshop', 'EXPERT', 'OFFRE', 7, 2, CURRENT_TIMESTAMP),
(24, 'Marketing Digital', 'DEBUTANT', 'DEMANDE', 7, 5, CURRENT_TIMESTAMP),
-- Voahangy (8)
(25, 'Marketing Digital', 'EXPERT', 'OFFRE', 8, 5, CURRENT_TIMESTAMP),
(26, 'SEO', 'INTERMEDIAIRE', 'OFFRE', 8, 5, CURRENT_TIMESTAMP),
(27, 'Rédaction Web', 'INTERMEDIAIRE', 'OFFRE', 8, 5, CURRENT_TIMESTAMP),
(28, 'Anglais', 'DEBUTANT', 'DEMANDE', 8, 4, CURRENT_TIMESTAMP),
-- Rija (9)
(29, 'Symfony', 'EXPERT', 'OFFRE', 9, 1, CURRENT_TIMESTAMP),
(30, 'Laravel', 'EXPERT', 'OFFRE', 9, 1, CURRENT_TIMESTAMP),
(31, 'Docker', 'INTERMEDIAIRE', 'OFFRE', 9, 1, CURRENT_TIMESTAMP),
(32, 'React Native', 'DEBUTANT', 'DEMANDE', 9, 1, CURRENT_TIMESTAMP),
-- Mirana (10)
(33, 'SQL', 'EXPERT', 'OFFRE', 10, 3, CURRENT_TIMESTAMP),
(34, 'Power BI', 'INTERMEDIAIRE', 'OFFRE', 10, 3, CURRENT_TIMESTAMP),
(35, 'Excel', 'INTERMEDIAIRE', 'OFFRE', 10, 3, CURRENT_TIMESTAMP),
(36, 'Python', 'INTERMEDIAIRE', 'DEMANDE', 10, 3, CURRENT_TIMESTAMP);

-- ---- Besoins d'apprentissage (9) ----
INSERT INTO learning_needs (id, user_id, skill_id, objectif, statut, created_at) VALUES
(1, 2, 4, 'Apprendre les bases du design UI pour soigner mes interfaces.', 'EN_ATTENTE', CURRENT_TIMESTAMP),
(2, 3, 8, 'Améliorer mon anglais professionnel pour les conférences.', 'EN_ATTENTE', CURRENT_TIMESTAMP),
(3, 4, 12, 'Découvrir React pour prototyper mes maquettes interactives.', 'EN_ATTENTE', CURRENT_TIMESTAMP),
(4, 5, 16, 'Me perfectionner en photographie pour mon portfolio.', 'EN_ATTENTE', CURRENT_TIMESTAMP),
(5, 6, 20, 'Apprendre Python pour l''analyse de données pédagogiques.', 'EN_ATTENTE', CURRENT_TIMESTAMP),
(6, 7, 24, 'Comprendre le marketing digital pour promouvoir mon studio.', 'EN_ATTENTE', CURRENT_TIMESTAMP),
(7, 8, 28, 'Renforcer mon anglais pour les clients internationaux.', 'EN_ATTENTE', CURRENT_TIMESTAMP),
(8, 9, 32, 'Me mettre au mobile avec React Native.', 'EN_ATTENTE', CURRENT_TIMESTAMP),
(9, 10, 36, 'Approfondir Python pour la data science.', 'EN_ATTENTE', CURRENT_TIMESTAMP);

-- ---- Échanges (12) : tous les stades du cycle ----
INSERT INTO exchanges (id, requester_id, expert_id, skill_id, date_echange, statut, created_at) VALUES
(1, 2, 3, 5, '2026-07-20', 'TERMINE', CURRENT_TIMESTAMP),
(2, 3, 2, 1, '2026-08-10', 'EN_ATTENTE', CURRENT_TIMESTAMP),
(3, 2, 3, 6, '2026-08-12', 'PLANIFIE', CURRENT_TIMESTAMP),
(4, 3, 2, 2, '2026-08-18', 'EN_COURS', CURRENT_TIMESTAMP),
(5, 4, 2, 1, '2026-07-25', 'TERMINE', CURRENT_TIMESTAMP),
(6, 2, 4, 9, '2026-08-15', 'ACCEPTE', CURRENT_TIMESTAMP),
(7, 5, 3, 5, '2026-08-22', 'EN_ATTENTE', CURRENT_TIMESTAMP),
(8, 6, 4, 11, '2026-07-18', 'TERMINE', CURRENT_TIMESTAMP),
(9, 7, 8, 25, '2026-08-28', 'PLANIFIE', CURRENT_TIMESTAMP),
(10, 8, 6, 17, '2026-07-30', 'TERMINE', CURRENT_TIMESTAMP),
(11, 9, 2, 1, '2026-09-02', 'EN_ATTENTE', CURRENT_TIMESTAMP),
(12, 10, 3, 7, '2026-08-10', 'ACCEPTE', CURRENT_TIMESTAMP);

-- ---- Avis (4) : sur les échanges terminés ----
INSERT INTO reviews (id, exchange_id, auteur_id, note, commentaire, created_at) VALUES
(1, 1, 2, 5, 'Session très enrichissante, merci Hery ! Ses explications sur Python étaient limpides.', CURRENT_TIMESTAMP),
(2, 5, 4, 5, 'Mialy explique Laravel avec beaucoup de pédagogie. Je recommande vivement !', CURRENT_TIMESTAMP),
(3, 8, 6, 4, 'Lala m''a bien guidée sur Photoshop, des astuces précieuses.', CURRENT_TIMESTAMP),
(4, 10, 8, 5, 'Fanja est une excellente professeure d''anglais, patiente et motivante.', CURRENT_TIMESTAMP);

-- ---- Messages (8) : conversations sur les échanges actifs ----
INSERT INTO messages (id, sender_id, receiver_id, contenu, lu, created_at) VALUES
(1, 3, 2, 'Bonjour Mialy, prêt pour la session Laravel ?', TRUE, CURRENT_TIMESTAMP),
(2, 2, 3, 'Bonjour Hery ! Oui, dispo mercredi après-midi.', TRUE, CURRENT_TIMESTAMP),
(3, 3, 2, 'Parfait, à mercredi !', FALSE, CURRENT_TIMESTAMP),
(4, 2, 4, 'Bonjour Lala, je suis très motivée pour apprendre le design UI !', FALSE, CURRENT_TIMESTAMP),
(5, 4, 2, 'Avec plaisir Mialy, on commence la semaine prochaine ?', TRUE, CURRENT_TIMESTAMP),
(6, 10, 3, 'Bonjour Hery, je voudrais en savoir plus sur le machine learning.', FALSE, CURRENT_TIMESTAMP),
(7, 3, 10, 'Bonjour Mirana ! On peut planifier une session cette semaine.', TRUE, CURRENT_TIMESTAMP),
(8, 5, 3, 'Salut Hery, je suis chaud pour le Python !', FALSE, CURRENT_TIMESTAMP);

-- ---- Notifications (6) ----
INSERT INTO notifications (id, user_id, message, lu, created_at) VALUES
(1, 2, 'Hery a accepté votre demande d''échange.', FALSE, CURRENT_TIMESTAMP),
(2, 3, 'Nouveau message de Mialy.', FALSE, CURRENT_TIMESTAMP),
(3, 4, 'Mialy souhaite apprendre le design UI avec vous.', FALSE, CURRENT_TIMESTAMP),
(4, 8, 'Naina souhaite apprendre le marketing digital avec vous.', TRUE, CURRENT_TIMESTAMP),
(5, 6, 'Voahangy a laissé un avis 5 étoiles.', TRUE, CURRENT_TIMESTAMP),
(6, 2, 'Rappel : échange planifié le 12 août avec Hery.', FALSE, CURRENT_TIMESTAMP);

-- ---- Favoris (6) ----
INSERT INTO favoris (id, user_id, expert_id, created_at) VALUES
(1, 2, 3, CURRENT_TIMESTAMP),
(2, 3, 2, CURRENT_TIMESTAMP),
(3, 2, 4, CURRENT_TIMESTAMP),
(4, 8, 6, CURRENT_TIMESTAMP),
(5, 5, 3, CURRENT_TIMESTAMP),
(6, 10, 3, CURRENT_TIMESTAMP);

-- ---- Demandes d'échange (4) ----
INSERT INTO demandes_echange (id, demandeur_id, expert_id, competence_id, message, date_proposee, statut, created_at) VALUES
(1, 3, 2, 1, 'Bonjour, je souhaiterais apprendre Laravel avec vous.', '2026-08-10', 'en_attente', CURRENT_TIMESTAMP),
(2, 4, 2, 1, 'J''aimerais consolider mes bases Laravel.', '2026-07-20', 'acceptee', CURRENT_TIMESTAMP),
(3, 7, 8, 26, 'Je veux améliorer le référencement SEO de mon studio photo.', '2026-08-28', 'en_attente', CURRENT_TIMESTAMP),
(4, 10, 3, 7, 'Découverte du machine learning, merci d''avance !', '2026-08-10', 'acceptee', CURRENT_TIMESTAMP);

-- ---- Disponibilités (10) ----
INSERT INTO disponibilites (id, user_id, jour, creneaux, created_at) VALUES
(1, 2, 'Lundi', '["09:00", "14:00"]', CURRENT_TIMESTAMP),
(2, 2, 'Mercredi', '["10:00", "16:00"]', CURRENT_TIMESTAMP),
(3, 3, 'Mardi', '["08:00", "15:00"]', CURRENT_TIMESTAMP),
(4, 4, 'Vendredi', '["09:00", "17:00"]', CURRENT_TIMESTAMP),
(5, 5, 'Jeudi', '["10:00", "14:00"]', CURRENT_TIMESTAMP),
(6, 6, 'Samedi', '["09:00", "12:00"]', CURRENT_TIMESTAMP),
(7, 7, 'Mercredi', '["14:00", "18:00"]', CURRENT_TIMESTAMP),
(8, 8, 'Lundi', '["10:00", "12:00"]', CURRENT_TIMESTAMP),
(9, 9, 'Mardi', '["09:00", "13:00"]', CURRENT_TIMESTAMP),
(10, 10, 'Jeudi', '["08:00", "11:00"]', CURRENT_TIMESTAMP);

-- ---- Galerie (4) : photos Unsplash libres ----
INSERT INTO exchange_images (id, exchange_id, user_id, image_url, description, created_at) VALUES
(1, 1, 3, 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80', 'Session Python en visio.', CURRENT_TIMESTAMP),
(2, 5, 2, 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80', 'Atelier Laravel : le projet final.', CURRENT_TIMESTAMP),
(3, 8, 4, 'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1200&q=80', 'Exercice Photoshop terminé.', CURRENT_TIMESTAMP),
(4, 10, 6, 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80', 'Cours d''anglais en groupe.', CURRENT_TIMESTAMP);

-- ---- Publications du fil d'actualité (6) ----
INSERT INTO publications (id, user_id, contenu, created_at) VALUES
(1, 9, 'Je viens de déployer mon dernier projet Laravel avec Docker. Si quelqu''un veut des conseils pour conteneuriser son app, je suis dispo !', CURRENT_TIMESTAMP - INTERVAL '26 hours'),
(2, 2, 'J''apprends le design UI ce mois-ci et je cherche des échanges sur Figma. Qui peut m''aider à faire mes premières maquettes ?', CURRENT_TIMESTAMP - INTERVAL '22 hours'),
(3, 7, 'Nouvelle série de photos de mon studio ! Je partagerai bientôt mes astuces de montage ici même.', CURRENT_TIMESTAMP - INTERVAL '18 hours'),
(4, 6, 'Petite info pratique : je propose désormais des sessions d''anglais en petits groupes le samedi matin. Contactez-moi !', CURRENT_TIMESTAMP - INTERVAL '12 hours'),
(5, 1, 'Bienvenue aux nouveaux membres de la communauté Zarao ! Pensez à compléter vos compétences.', CURRENT_TIMESTAMP - INTERVAL '6 hours'),
(6, 8, 'Je viens de créer un guide SEO pour les débutants. Faites-moi signe si ça vous intéresse !', CURRENT_TIMESTAMP - INTERVAL '2 hours');

-- ---- Réactions (11) : mix encourager / adorer ----
INSERT INTO publication_reactions (publication_id, user_id, type_reaction, created_at) VALUES
(1, 2, 'ENCOURAGER', CURRENT_TIMESTAMP),
(1, 4, 'ADORER', CURRENT_TIMESTAMP),
(1, 10, 'ENCOURAGER', CURRENT_TIMESTAMP),
(2, 3, 'ADORER', CURRENT_TIMESTAMP),
(2, 9, 'ENCOURAGER', CURRENT_TIMESTAMP),
(3, 6, 'ENCOURAGER', CURRENT_TIMESTAMP),
(3, 7, 'ADORER', CURRENT_TIMESTAMP),
(4, 2, 'ENCOURAGER', CURRENT_TIMESTAMP),
(4, 4, 'ENCOURAGER', CURRENT_TIMESTAMP),
(5, 8, 'ADORER', CURRENT_TIMESTAMP),
(6, 7, 'ENCOURAGER', CURRENT_TIMESTAMP);

-- ---- Commentaires (4) ----
INSERT INTO publication_comments (id, publication_id, user_id, contenu, created_at) VALUES
(1, 1, 4, 'Bravo, le déploiement Docker, c''est la classe !', CURRENT_TIMESTAMP - INTERVAL '24 hours'),
(2, 1, 9, 'Merci Lala, n''hésite pas si tu as des questions !', CURRENT_TIMESTAMP - INTERVAL '23 hours'),
(3, 2, 3, 'Ça m''intéresse ! Compte sur moi pour t''aider sur les maquettes.', CURRENT_TIMESTAMP - INTERVAL '20 hours'),
(4, 5, 1, 'Merci à vous, la communauté grandit chaque jour !', CURRENT_TIMESTAMP - INTERVAL '5 hours');

-- Réinitialise les séquences après insertion avec des IDs explicites
SELECT setval(pg_get_serial_sequence('users', 'id'), (SELECT MAX(id) FROM users));
SELECT setval(pg_get_serial_sequence('categories', 'id'), (SELECT MAX(id) FROM categories));
SELECT setval(pg_get_serial_sequence('skills', 'id'), (SELECT MAX(id) FROM skills));
SELECT setval(pg_get_serial_sequence('learning_needs', 'id'), (SELECT MAX(id) FROM learning_needs));
SELECT setval(pg_get_serial_sequence('exchanges', 'id'), (SELECT MAX(id) FROM exchanges));
SELECT setval(pg_get_serial_sequence('reviews', 'id'), (SELECT MAX(id) FROM reviews));
SELECT setval(pg_get_serial_sequence('messages', 'id'), (SELECT MAX(id) FROM messages));
SELECT setval(pg_get_serial_sequence('notifications', 'id'), (SELECT MAX(id) FROM notifications));
SELECT setval(pg_get_serial_sequence('favoris', 'id'), (SELECT MAX(id) FROM favoris));
SELECT setval(pg_get_serial_sequence('demandes_echange', 'id'), (SELECT MAX(id) FROM demandes_echange));
SELECT setval(pg_get_serial_sequence('disponibilites', 'id'), (SELECT MAX(id) FROM disponibilites));
SELECT setval(pg_get_serial_sequence('exchange_images', 'id'), (SELECT MAX(id) FROM exchange_images));
SELECT setval(pg_get_serial_sequence('publications', 'id'), (SELECT MAX(id) FROM publications));
SELECT setval(pg_get_serial_sequence('publication_reactions', 'id'), (SELECT MAX(id) FROM publication_reactions));
SELECT setval(pg_get_serial_sequence('publication_comments', 'id'), (SELECT MAX(id) FROM publication_comments));
