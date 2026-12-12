USE arbitraje;

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre_usuario VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    rol ENUM('admin','usuario') NOT NULL DEFAULT 'usuario',
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Guarda el hash SHA-256 del token, no el token: si se filtra la tabla, las sesiones no sirven
CREATE TABLE sesiones (
    id CHAR(64) PRIMARY KEY,
    usuario_id INT NOT NULL,
    creada_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expira_en DATETIME NOT NULL,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_expira (expira_en)
);

-- El historial pasa a ser por usuario
DELETE FROM historial_respuestas WHERE id > 0;

ALTER TABLE historial_respuestas
    ADD COLUMN usuario_id INT NOT NULL AFTER id,
    ADD INDEX idx_usuario_pregunta_fecha (usuario_id, pregunta_id, fecha),
    ADD CONSTRAINT fk_historial_usuario
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE;