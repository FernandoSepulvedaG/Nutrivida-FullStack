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
