CREATE DATABASE IF NOT EXISTS observatech
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE observatech;

CREATE TABLE IF NOT EXISTS usuarios (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  nombre   VARCHAR(100) NOT NULL,
  email    VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  rol      ENUM('admin','profesor','alumno') NOT NULL DEFAULT 'alumno',
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  estado   ENUM('activo','inactivo') NOT NULL DEFAULT 'activo'
);

CREATE TABLE IF NOT EXISTS narrativas (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  titulo     VARCHAR(200) NOT NULL,
  contenido  TEXT         NOT NULL,
  autor      VARCHAR(150) NOT NULL,
  pdf_url    VARCHAR(500) DEFAULT NULL,
  fecha_creacion      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  estado     ENUM('activa','inactiva') NOT NULL DEFAULT 'activa'
);

CREATE TABLE IF NOT EXISTS evaluaciones (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  titulo       VARCHAR(200) NOT NULL,
  tipo         ENUM('diagnostica','final','autoevaluacion') NOT NULL DEFAULT 'diagnostica',
  descripcion  TEXT,
  pdf_url      VARCHAR(500) DEFAULT NULL,
  creada_por   INT,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  estado       ENUM('activa','cerrada') NOT NULL DEFAULT 'activa',
  FOREIGN KEY (creada_por) REFERENCES usuarios(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS evaluacion_preguntas (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  evaluacion_id     INT NOT NULL,
  enunciado         TEXT NOT NULL,
  opciones_json     JSON NOT NULL,
  respuesta_correcta INT NOT NULL DEFAULT 0,
  FOREIGN KEY (evaluacion_id) REFERENCES evaluaciones(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS instrumentos (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  titulo         VARCHAR(200) NOT NULL,
  tipo           ENUM('entrevista','encuesta','formulario') NOT NULL DEFAULT 'entrevista',
  objetivo       TEXT,
  preguntas_json JSON NOT NULL,
  pdf_url        VARCHAR(500) DEFAULT NULL,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS calificaciones (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  evaluacion_id  INT NOT NULL,
  usuario_email  VARCHAR(150) NOT NULL,
  correctas      INT NOT NULL DEFAULT 0,
  total          INT NOT NULL DEFAULT 0,
  porcentaje     DECIMAL(5,2) NOT NULL DEFAULT 0,
  respuestas_json JSON NOT NULL,
  fecha_intento  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (evaluacion_id) REFERENCES evaluaciones(id) ON DELETE CASCADE
);

-- Usuario de prueba (password: admin123)
INSERT IGNORE INTO usuarios (nombre, email, password, rol)
VALUES ('Administrador','admin@observatech.edu.co','admin123','admin');
