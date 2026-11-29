-- OPCIONAL: esquema manual para una base nueva sin Flyway.
-- No ejecutar este archivo si Spring Boot administrará el esquema con Flyway (modo recomendado).
USE nutrivida;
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
-- Las credenciales van en una entidad separada de los pacientes.
-- La columna password_hash almacena BCrypt, NUNCA el texto plano.
CREATE TABLE IF NOT EXISTS usuario (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    correo VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    rol VARCHAR(20) NOT NULL
);
-- Campos adicionales; se conservan V1 y V2 sin alterar sus checksums.
ALTER TABLE cliente ADD COLUMN usuario_id BIGINT UNIQUE;
ALTER TABLE cliente ADD COLUMN fecha_nacimiento DATE;
-- Usuarios antiguos sin cliente previo reciben perfil mínimo. No se vinculan
-- automáticamente clientes históricos con el mismo correo (requieren revisión).
INSERT INTO cliente (nombre, correo, usuario_id)
SELECT u.correo, u.correo, u.id FROM usuario u
WHERE u.rol = 'USER' AND NOT EXISTS (SELECT 1 FROM cliente c WHERE LOWER(c.correo) = LOWER(u.correo));
CREATE TABLE plan_activo (
    cliente_id BIGINT NOT NULL,
    producto_id BIGINT NOT NULL,
    PRIMARY KEY (cliente_id, producto_id),
    CONSTRAINT fk_plan_cliente FOREIGN KEY (cliente_id) REFERENCES cliente(id) ON DELETE CASCADE,
    CONSTRAINT fk_plan_producto FOREIGN KEY (producto_id) REFERENCES producto(id) ON DELETE CASCADE
);
-- Carga inicial UNA vez, solo si no hay productos. No se recrean tras un DELETE.
INSERT INTO producto (name, price, categoria, calorias, descripcion)
SELECT name, price, categoria, calorias, descripcion FROM (
    SELECT 'Plan Rendimiento Deportivo' AS name, 35000 AS price, 'Deporte' AS categoria, 2800 AS calorias, 'Diseñado para atletas y deportistas de alto rendimiento.' AS descripcion
    UNION ALL SELECT 'Plan Salud Metabólica', 30000, 'Salud', 2000, 'Enfocado en estabilizar niveles de glucosa y colesterol.'
    UNION ALL SELECT 'Plan Pérdida de Peso', 28000, 'Control Peso', 1600, 'Déficit calórico estructurado sin perder masa muscular.'
    UNION ALL SELECT 'Plan Vegetariano / Vegano', 32000, 'Vegetariano', 2100, 'Alimentación basada en plantas con adecuado aporte proteico.'
) semilla WHERE NOT EXISTS (SELECT 1 FROM producto);
