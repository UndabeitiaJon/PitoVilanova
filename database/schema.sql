CREATE DATABASE IF NOT EXISTS arbitraje
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE arbitraje;

CREATE TABLE reglas (
    id INT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL
);

CREATE TABLE preguntas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    regla_id INT NULL,
    confianza_regla ENUM('alta','media','baja') NULL,
    enunciado TEXT NOT NULL,
    hash_enunciado CHAR(64) NOT NULL UNIQUE,
    explicacion_base TEXT,
    es_generada_por_ia BOOLEAN NOT NULL DEFAULT FALSE,
    FOREIGN KEY (regla_id) REFERENCES reglas(id)
);

CREATE TABLE opciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pregunta_id INT NOT NULL,
    texto TEXT NOT NULL,
    es_correcta BOOLEAN NOT NULL DEFAULT FALSE,
    FOREIGN KEY (pregunta_id) REFERENCES preguntas(id) ON DELETE CASCADE
);

CREATE TABLE historial_respuestas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pregunta_id INT NOT NULL,
    es_acierto BOOLEAN NOT NULL,
    fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pregunta_id) REFERENCES preguntas(id) ON DELETE CASCADE,
    INDEX idx_pregunta_fecha (pregunta_id, fecha)
);

INSERT INTO reglas (id, nombre) VALUES
(1,  'El terreno de juego'),
(2,  'El balón'),
(3,  'Los jugadores'),
(4,  'El equipamiento de los jugadores'),
(5,  'El árbitro'),
(6,  'Los demás miembros del equipo arbitral'),
(7,  'La duración del partido'),
(8,  'El inicio y la reanudación del juego'),
(9,  'El balón en juego y fuera de juego'),
(10, 'Determinación del resultado de un partido'),
(11, 'El fuera de juego'),
(12, 'Faltas y conducta incorrecta'),
(13, 'Tiros libres'),
(14, 'El penal'),
(15, 'El saque de banda'),
(16, 'El saque de meta'),
(17, 'El saque de esquina');