-- Carga inicial UNA vez, solo si no hay productos. No se recrean tras un DELETE.
INSERT INTO producto (name, price, categoria, calorias, descripcion)
SELECT name, price, categoria, calorias, descripcion FROM (
    SELECT 'Plan Rendimiento Deportivo' AS name, 35000 AS price, 'Deporte' AS categoria, 2800 AS calorias, 'Diseñado para atletas y deportistas de alto rendimiento.' AS descripcion
    UNION ALL SELECT 'Plan Salud Metabólica', 30000, 'Salud', 2000, 'Enfocado en estabilizar niveles de glucosa y colesterol.'
    UNION ALL SELECT 'Plan Pérdida de Peso', 28000, 'Control Peso', 1600, 'Déficit calórico estructurado sin perder masa muscular.'
    UNION ALL SELECT 'Plan Vegetariano / Vegano', 32000, 'Vegetariano', 2100, 'Alimentación basada en plantas con adecuado aporte proteico.'
) semilla WHERE NOT EXISTS (SELECT 1 FROM producto);
