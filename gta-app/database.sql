-- ============================================================
--  GTA Cars — Script SQL complet
--  Base de données : gta_cars
-- ============================================================

CREATE DATABASE IF NOT EXISTS gta_cars
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE gta_cars;

-- ------------------------------------------------------------
-- Table : users
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id         INT          NOT NULL AUTO_INCREMENT,
    username   VARCHAR(50)  NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------
-- Table : cars
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cars (
    id         INT            NOT NULL AUTO_INCREMENT,
    name       VARCHAR(100)   NOT NULL,
    brand      VARCHAR(100)   NOT NULL,
    price      DECIMAL(12, 2) NOT NULL DEFAULT 0,
    speed      INT            NOT NULL DEFAULT 0,
    image_url  VARCHAR(255)   DEFAULT NULL,
    deleted    TINYINT(1)     NOT NULL DEFAULT 0,
    created_at TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------
-- Table : car_votes  (1 vote / user / voiture — clé unique)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS car_votes (
    id         INT       NOT NULL AUTO_INCREMENT,
    user_id    INT       NOT NULL,
    car_id     INT       NOT NULL,
    voted_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_user_car (user_id, car_id),
    CONSTRAINT fk_votes_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_votes_car  FOREIGN KEY (car_id)  REFERENCES cars  (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Données de démonstration (voitures GTA V)
-- ============================================================
INSERT INTO cars (name, brand, price, speed, image_url) VALUES
    ('Cheetah',     'Grotti',       650000,  340, '/images/cars/cheetah.webp'),
    ('Zentorno',    'Pegassi',      725000,  330, '/images/cars/zentorno.webp'),
    ('T20',         'Progen',       2200000, 338, '/images/cars/t20.webp'),
    ('Turismo R',   'Grotti',       500000,  315, '/images/cars/turismo_r.webp'),
    ('Infernus',    'Pegassi',      440000,  310, '/images/cars/infernus.webp'),
    ('Bullet',      'Vapid',        155000,  300, '/images/cars/bullet.webp'),
    ('Adder',       'Truffade',     1000000, 359, '/images/cars/adder.webp'),
    ('Entity XF',   'Overflod',     795000,  328, '/images/cars/entity_xf.webp'),
    ('Osiris',      'Pegassi',      1950000, 334, '/images/cars/osiris.webp'),
    ('FMJ',         'Lampadati',    1750000, 345, '/images/cars/fmj.webp');
