-- Las credenciales van en una entidad separada de los pacientes.
-- La columna password_hash almacena BCrypt, NUNCA el texto plano.
CREATE TABLE IF NOT EXISTS usuario (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    correo VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    rol VARCHAR(20) NOT NULL
);
