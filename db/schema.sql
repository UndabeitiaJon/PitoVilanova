-- db/schema.sql
SET NAMES utf8mb4;

CREATE TABLE reglas (
  id     TINYINT UNSIGNED PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE preguntas (
  id                 INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  regla_id           TINYINT UNSIGNED NULL,
  confianza_regla    ENUM('alta','media','baja') NULL,
  enunciado          TEXT NOT NULL,
  hash_enunciado     CHAR(64) NOT NULL,
  explicacion_base   TEXT NULL,
  es_generada_por_ia BOOLEAN NOT NULL DEFAULT FALSE,
  creada_en          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_hash (hash_enunciado),
  KEY idx_regla (regla_id),
  CONSTRAINT fk_preg_regla FOREIGN KEY (regla_id) REFERENCES reglas(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE opciones (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pregunta_id INT UNSIGNED NOT NULL,
  texto       TEXT NOT NULL,
  es_correcta BOOLEAN NOT NULL DEFAULT FALSE,
  KEY idx_pregunta (pregunta_id),
  CONSTRAINT fk_op_preg FOREIGN KEY (pregunta_id) REFERENCES preguntas(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE usuarios (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre_usuario VARCHAR(50) NOT NULL,
  password_hash  VARCHAR(255) NOT NULL,
  rol            ENUM('admin','usuario') NOT NULL DEFAULT 'usuario',
  activo         BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_nombre (nombre_usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE sesiones (
  id         CHAR(64) PRIMARY KEY,           -- SHA-256 del token de la cookie
  usuario_id INT UNSIGNED NOT NULL,
  expira_en  DATETIME NOT NULL,
  KEY idx_expira (expira_en),
  KEY idx_usuario (usuario_id),
  CONSTRAINT fk_ses_user FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE historial_respuestas (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id  INT UNSIGNED NOT NULL,
  pregunta_id INT UNSIGNED NOT NULL,
  es_acierto  BOOLEAN NOT NULL,
  fecha       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_usuario_preg (usuario_id, pregunta_id, id),
  CONSTRAINT fk_his_user FOREIGN KEY (usuario_id)  REFERENCES usuarios(id)  ON DELETE CASCADE,
  CONSTRAINT fk_his_preg FOREIGN KEY (pregunta_id) REFERENCES preguntas(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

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