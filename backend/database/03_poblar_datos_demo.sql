-- Ejecutar DESPUÉS de que Flyway haya creado las tablas (o después de 02 en modo manual).
-- Datos ficticios para demostrar CRUD. No crea cuentas ni contraseñas.
USE nutrivida;
START TRANSACTION;
INSERT INTO producto (name,price,categoria,calorias,descripcion)
SELECT 'Plan Demo SQL',24000,'Bienestar',1800,'Registro ficticio para probar el CRUD.'
WHERE NOT EXISTS (SELECT 1 FROM producto WHERE name='Plan Demo SQL');
INSERT INTO cliente (nombre,correo,telefono,peso,estatura,actividad,restricciones,fecha_nacimiento)
SELECT 'Paciente Demo SQL','paciente.demo@example.com','',70,170,'Moderado','Ninguna','1995-05-12'
WHERE NOT EXISTS (SELECT 1 FROM cliente WHERE correo='paciente.demo@example.com');
SET @cliente_demo=(SELECT id FROM cliente WHERE correo='paciente.demo@example.com');
SET @producto_demo=(SELECT MIN(id) FROM producto WHERE name='Plan Demo SQL');
INSERT INTO venta (cliente_id,producto_id,cantidad,total)
SELECT @cliente_demo,p.id,2,p.price*2 FROM producto p WHERE p.id=@producto_demo
AND NOT EXISTS (SELECT 1 FROM venta v WHERE v.cliente_id=@cliente_demo AND v.producto_id=@producto_demo);
INSERT INTO plan_activo (cliente_id,producto_id) VALUES (@cliente_demo,@producto_demo)
ON DUPLICATE KEY UPDATE producto_id=producto_id;
COMMIT;
-- Verificar persistencia:
SELECT * FROM producto;
SELECT * FROM cliente;
SELECT * FROM venta;
