-- Solo para las dos cuentas de demostracion local de NutriVida.
-- Ejecutar con MySQL Workbench. Conserva IDs, roles y datos existentes.
USE nutrivida;
START TRANSACTION;
INSERT INTO usuario (correo, password_hash, rol)
SELECT 'admin@nutri.cl', '$2y$10$4Tsqo9//KXj7QIuOzzWJ5erlQQ4D/GbGInt2LjoJD/Hw3LsrOhirC', 'ADMIN'
WHERE NOT EXISTS (SELECT 1 FROM usuario WHERE correo = 'admin@nutri.cl');
INSERT INTO usuario (correo, password_hash, rol)
SELECT 'paciente@nutri.cl', '$2y$10$4Tsqo9//KXj7QIuOzzWJ5erlQQ4D/GbGInt2LjoJD/Hw3LsrOhirC', 'USER'
WHERE NOT EXISTS (SELECT 1 FROM usuario WHERE correo = 'paciente@nutri.cl');
UPDATE usuario SET password_hash = '$2y$10$4Tsqo9//KXj7QIuOzzWJ5erlQQ4D/GbGInt2LjoJD/Hw3LsrOhirC' WHERE correo = 'admin@nutri.cl' AND rol = 'ADMIN';
UPDATE usuario SET password_hash = '$2y$10$4Tsqo9//KXj7QIuOzzWJ5erlQQ4D/GbGInt2LjoJD/Hw3LsrOhirC' WHERE correo = 'paciente@nutri.cl' AND rol = 'USER';
INSERT INTO cliente (nombre, correo, usuario_id)
SELECT 'Juan Pérez', u.correo, u.id FROM usuario u
WHERE u.correo = 'paciente@nutri.cl' AND u.rol = 'USER'
AND NOT EXISTS (SELECT 1 FROM cliente c WHERE c.correo = u.correo OR c.usuario_id = u.id);
UPDATE cliente c JOIN usuario u ON c.correo = u.correo
LEFT JOIN cliente vinculado ON vinculado.usuario_id = u.id
SET c.usuario_id = u.id
WHERE u.correo = 'paciente@nutri.cl' AND u.rol = 'USER' AND c.usuario_id IS NULL AND vinculado.id IS NULL;
COMMIT;
SELECT id, correo, rol FROM usuario WHERE correo IN ('admin@nutri.cl', 'paciente@nutri.cl');
SELECT id, correo, usuario_id FROM cliente WHERE correo = 'paciente@nutri.cl';
-- Si los roles o el vinculo no coinciden, revisar antes de cambiar otros datos.
