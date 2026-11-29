-- Instalacion NUEVA: tablas de las entidades existentes (sin relaciones JPA).
-- Para una base MySQL antigua, activar FLYWAY baseline una sola vez para
-- registrar V1 sin recrear ni borrar los datos previos.
CREATE TABLE IF NOT EXISTS producto (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255),
    price DOUBLE NOT NULL,
    categoria VARCHAR(255),
    calorias INTEGER,
    descripcion VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS cliente (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255),
    correo VARCHAR(255) NOT NULL UNIQUE,
    telefono VARCHAR(255),
    peso DOUBLE,
    estatura DOUBLE,
    actividad VARCHAR(255),
    restricciones VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS venta (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    cliente_id BIGINT,
    producto_id BIGINT,
    cantidad INTEGER NOT NULL,
    total DECIMAL(14, 2)
);
