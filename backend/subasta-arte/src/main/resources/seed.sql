-- =====================================================================
-- Datos de demostración (SOLO DATOS, no crea tablas)
-- Requiere haber ejecutado antes: database/subasta_arte.sql
-- No lo ejecuta Spring automáticamente.
--
-- Deja la base lista para iniciar la demo desde cero:
--   * limpia todas las tablas y reinicia sus AUTO_INCREMENT
--   * carga solo usuarios (verificados y no verificados para probar Proxy)
--   * carga 5 obras de ejemplo con imágenes de Wikimedia Commons
--   * la sala de subastas arranca vacía:
--     las subastas, pujas y notificaciones se crean en vivo
-- =====================================================================

USE subasta_arte;

SET NAMES utf8mb4;

-- 1. LIMPIEZA TOTAL (se desactivan FKs para poder truncar en cualquier orden)
SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE notificaciones;
TRUNCATE TABLE pujas;
TRUNCATE TABLE subastas;
TRUNCATE TABLE obras;
TRUNCATE TABLE usuarios;

-- Reinicio explícito de AUTO_INCREMENT (TRUNCATE ya lo reinicia, pero se
-- deja explícito para que el estado inicial sea siempre el mismo).
ALTER TABLE notificaciones AUTO_INCREMENT = 1;
ALTER TABLE pujas          AUTO_INCREMENT = 1;
ALTER TABLE subastas       AUTO_INCREMENT = 1;
ALTER TABLE obras          AUTO_INCREMENT = 1;
ALTER TABLE usuarios       AUTO_INCREMENT = 1;

SET FOREIGN_KEY_CHECKS = 1;

-- 2. USUARIOS
-- 3 verificados (pueden pujar) + 2 no verificados (Proxy debe bloquearlos).
-- La columna password es obligatoria en la entidad Usuario; se usa un valor demo.
INSERT INTO usuarios (id, username, email, password, verificado) VALUES
(1, 'italo',   'italo@galeria.pe',   'demo1234', true),
(2, 'jhairo',  'jhairo@galeria.pe',  'demo1234', true),
(3, 'antonio', 'antonio@galeria.pe', 'demo1234', true),
(4, 'valeria', 'valeria@correo.pe',  'demo1234', false),
(5, 'diego',   'diego@correo.pe',    'demo1234', false);

-- 3. OBRAS
-- Repartidas entre los integrantes y con imágenes de Wikimedia Commons.
-- Quedan disponibles para crear subastas durante la demostración.
INSERT INTO obras (id, titulo, artista, descripcion, precio_base, propietario_id, imagen_url) VALUES
(1, 'La noche estrellada', 'Vincent van Gogh', 'Óleo sobre lienzo, estilo postimpresionista.', 2500.00, 1, 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/Vincent_van_Gogh%2C_The_Starry_Night_%281889%29%2C_MoMA.jpg/960px-Vincent_van_Gogh%2C_The_Starry_Night_%281889%29%2C_MoMA.jpg'),
(2, 'El caminante sobre el mar de nubes', 'Caspar David Friedrich', 'Óleo sobre tela, romanticismo alemán.', 1800.00, 2, 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/Caspar_David_Friedrich_-_Wanderer_above_the_sea_of_fog.jpg/960px-Caspar_David_Friedrich_-_Wanderer_above_the_sea_of_fog.jpg'),
(3, 'La gran ola de Kanagawa', 'Katsushika Hokusai', 'Xilografía japonesa estilo ukiyo-e.', 1200.00, 3, 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Tsunami_by_hokusai_19th_century.jpg/960px-Tsunami_by_hokusai_19th_century.jpg'),
(4, 'Nenúfares', 'Claude Monet', 'Óleo sobre lienzo de la serie de Giverny.', 3000.00, 1, 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/Claude_Monet_-_Water_Lilies_-_1906%2C_Ryerson.jpg/960px-Claude_Monet_-_Water_Lilies_-_1906%2C_Ryerson.jpg'),
(5, 'La joven de la perla', 'Johannes Vermeer', 'Óleo sobre lienzo, pintura barroca neerlandesa.', 2200.00, 2, 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/Meisje_met_de_parel.jpg/960px-Meisje_met_de_parel.jpg');

-- 4. SUBASTAS, PUJAS Y NOTIFICACIONES
-- Intencionalmente vacías: se crean durante la demostración en vivo.
