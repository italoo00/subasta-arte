-- =====================================================================
-- Subasta de Obras de Arte - Script de ESTRUCTURA MySQL 8 (XAMPP)
-- Base: subasta_arte
-- Codificación: utf8mb4
-- Los datos de demostración están en:
--   backend/subasta-arte/src/main/resources/seed.sql
-- =====================================================================

CREATE DATABASE IF NOT EXISTS subasta_arte
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE subasta_arte;

SET NAMES utf8mb4;

-- ---------------------------------------------------------------------
-- Usuarios
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    username    VARCHAR(255) NOT NULL,
    email       VARCHAR(255) NOT NULL,
    password    VARCHAR(255) NOT NULL,
    verificado  BIT(1)       NOT NULL DEFAULT b'0',
    PRIMARY KEY (id),
    UNIQUE KEY uk_usuarios_username (username),
    UNIQUE KEY uk_usuarios_email (email)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Obras
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS obras (
    id              BIGINT         NOT NULL AUTO_INCREMENT,
    titulo          VARCHAR(255)   NOT NULL,
    artista         VARCHAR(255)   NOT NULL,
    descripcion     VARCHAR(1000)  NULL,
    imagen_url      VARCHAR(255)   NULL,
    precio_base     DECIMAL(38, 2) NOT NULL,
    propietario_id  BIGINT         NOT NULL,
    PRIMARY KEY (id),
    KEY idx_obras_propietario (propietario_id),
    CONSTRAINT chk_obras_precio_base CHECK (precio_base > 0)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Subastas
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS subastas (
    id                  BIGINT         NOT NULL AUTO_INCREMENT,
    obra_id             BIGINT         NOT NULL,
    fecha_inicio        DATETIME(6)    NOT NULL,
    fecha_fin           DATETIME(6)    NOT NULL,
    estado              VARCHAR(255)   NOT NULL,
    tipo_subasta        VARCHAR(255)   NOT NULL,
    precio_reserva      DECIMAL(38, 2) NULL,
    precio_actual       DECIMAL(38, 2) NOT NULL,
    tipo_incremento     VARCHAR(255)   NULL,
    valor_incremento    DECIMAL(38, 2) NULL,
    postor_actual_id    BIGINT         NULL,
    ganador_id          BIGINT         NULL,
    monto_final         DECIMAL(38, 2) NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_subastas_obra (obra_id),
    KEY idx_subastas_estado (estado),
    KEY idx_subastas_fechas (fecha_inicio, fecha_fin),
    KEY idx_subastas_postor_actual (postor_actual_id),
    KEY idx_subastas_ganador (ganador_id),
    CONSTRAINT fk_subastas_obra
        FOREIGN KEY (obra_id) REFERENCES obras (id),
    CONSTRAINT chk_subastas_fechas CHECK (fecha_fin > fecha_inicio),
    CONSTRAINT chk_subastas_precio_actual CHECK (precio_actual >= 0),
    CONSTRAINT chk_subastas_precio_reserva
        CHECK (precio_reserva IS NULL OR precio_reserva >= 0),
    CONSTRAINT chk_subastas_valor_incremento
        CHECK (valor_incremento IS NULL OR valor_incremento > 0),
    CONSTRAINT chk_subastas_estado
        CHECK (estado IN ('PROGRAMADA', 'ACTIVA', 'CERRADA', 'ADJUDICADA')),
    CONSTRAINT chk_subastas_tipo
        CHECK (tipo_subasta IN ('NORMAL', 'RESERVA')),
    CONSTRAINT chk_subastas_incremento
        CHECK (tipo_incremento IS NULL OR tipo_incremento IN ('FIJO', 'PORCENTUAL'))
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Pujas
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pujas (
    id          BIGINT         NOT NULL AUTO_INCREMENT,
    subasta_id  BIGINT         NOT NULL,
    postor_id   BIGINT         NOT NULL,
    monto       DECIMAL(38, 2) NOT NULL,
    fecha_puja  DATETIME(6)    NOT NULL,
    PRIMARY KEY (id),
    KEY idx_pujas_subasta_monto (subasta_id, monto),
    KEY idx_pujas_postor (postor_id),
    CONSTRAINT fk_pujas_subasta
        FOREIGN KEY (subasta_id) REFERENCES subastas (id),
    CONSTRAINT fk_pujas_postor
        FOREIGN KEY (postor_id) REFERENCES usuarios (id),
    CONSTRAINT chk_pujas_monto CHECK (monto > 0)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Notificaciones (patrón Observer al superar una puja)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notificaciones (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    usuario_id  BIGINT       NOT NULL,
    subasta_id  BIGINT       NOT NULL,
    mensaje     VARCHAR(500) NOT NULL,
    fecha       DATETIME(6)  NOT NULL,
    leida       BIT(1)       NOT NULL DEFAULT b'0',
    PRIMARY KEY (id),
    KEY idx_notificaciones_usuario (usuario_id, leida, fecha),
    KEY idx_notificaciones_subasta (subasta_id),
    CONSTRAINT fk_notificaciones_usuario
        FOREIGN KEY (usuario_id) REFERENCES usuarios (id),
    CONSTRAINT fk_notificaciones_subasta
        FOREIGN KEY (subasta_id) REFERENCES subastas (id)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;
