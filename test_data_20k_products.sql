-- Script para cargar datos de prueba con 20,000 productos
-- Ejecutar en el SQL Editor de Supabase después del schema.sql

-- Función auxiliar para generar nombres aleatorios
CREATE OR REPLACE FUNCTION random_name(prefix TEXT, max_num INTEGER)
RETURNS TEXT AS $$
BEGIN
  RETURN prefix || ' ' || (random() * max_num + 1)::INTEGER;
END;
$$ LANGUAGE plpgsql;

-- Insertar más categorías de prueba
INSERT INTO categories (name, description) VALUES
  ('Motores', 'Motores y componentes eléctricos'),
  ('Electrónica Naval', 'Componentes electrónicos para navegación'),
  ('Cabuylería Metálica', 'Cables y cadenas metálicas'),
  ('Iluminación', 'Luces y sistemas de iluminación'),
  ('Seguridad', 'Equipos de seguridad y salvamento'),
  ('Herramientas Eléctricas', 'Herramientas eléctricas y neumáticas'),
  ('Pinturas Especiales', 'Pinturas marinas y anticorrosivas'),
  ('Selladores', 'Selladores y adhesivos marinos'),
  ('Filtros', 'Filtros de agua, aceite y combustible'),
  ('Baterías', 'Baterías y sistemas de carga');

-- Insertar más unidades
INSERT INTO units (code, name) VALUES
  ('pieza', 'Pieza'),
  ('jgo', 'Juego'),
  ('kit', 'Kit'),
  ('par', 'Par'),
  ('rollo', 'Rollo'),
  ('hoja', 'Hoja'),
  ('placa', 'Placa'),
  ('tubo', 'Tubo'),
  ('barra', 'Barra'),
  ('bobina', 'Bobina');

-- Insertar proveedores de prueba
INSERT INTO suppliers (name, contact, phone, email) VALUES
  ('Marítima del Pacífico S.A.', 'Carlos Rodríguez', '+56 9 8765 4321', 'contacto@maritimapacífico.cl'),
  ('Náutica Industrial Ltda.', 'María González', '+56 9 8765 4322', 'ventas@nauticaindustrial.cl'),
  ('Ocean Tech Solutions', 'Pedro Martínez', '+56 9 8765 4323', 'pedro@oceantech.cl'),
  ('Puerto Montt Supplies', 'Ana López', '+56 9 8765 4324', 'ana@puertomontt.cl'),
  ('Valparaíso Marine Parts', 'José Silva', '+56 9 8765 4325', 'jose@valparaisomarine.cl'),
  ('Antofagasta Boat Supplies', 'Carmen Díaz', '+56 9 8765 4326', 'carmen@antofagasta.cl'),
  ('Concepción Nautical', 'Roberto Torres', '+56 9 8765 4327', 'roberto@concepcionnautical.cl'),
  ('Punta Arenas Marine', 'Patricia Ruiz', '+56 9 8765 4328', 'patricia@puntaarenas.cl'),
  ('Iquique Yacht Parts', 'Miguel Castro', '+56 9 8765 4329', 'miguel@iquiqueyacht.cl'),
  ('Coquimbo Marine Supply', 'Luisa Morales', '+56 9 8765 4330', 'luisa@coquimbomarine.cl');

-- Crear tabla temporal para generar productos masivamente
CREATE TEMP TABLE temp_products AS
SELECT
  generate_series(1, 20000) as id,
  ('Producto ' || generate_series(1, 20000)) as name,
  ('Código ' || LPAD(generate_series(1, 20000)::TEXT, 6, '0')) as code,
  CASE (random() * 9 + 1)::INTEGER
    WHEN 1 THEN 'Madera'
    WHEN 2 THEN 'Velas'
    WHEN 3 THEN 'Mástiles'
    WHEN 4 THEN 'Cabuyería'
    WHEN 5 THEN 'Electrónica'
    WHEN 6 THEN 'Herramientas'
    WHEN 7 THEN 'Pinturas'
    WHEN 8 THEN 'Motores'
    WHEN 9 THEN 'Electrónica Naval'
    ELSE 'Accesorios'
  END as category_name,
  CASE (random() * 9 + 1)::INTEGER
    WHEN 1 THEN 'kg'
    WHEN 2 THEN 'm'
    WHEN 3 THEN 'u'
    WHEN 4 THEN 'l'
    WHEN 5 THEN 'm2'
    WHEN 6 THEN 'pieza'
    WHEN 7 THEN 'jgo'
    WHEN 8 THEN 'kit'
    WHEN 9 THEN 'par'
    ELSE 'rollo'
  END as unit_code,
  'Descripción detallada del ' || ('Producto ' || generate_series(1, 20000)) as description,
  jsonb_build_object(
    'marca', CASE (random() * 4 + 1)::INTEGER
      WHEN 1 THEN 'Yamaha'
      WHEN 2 THEN 'Mercury'
      WHEN 3 THEN 'Volvo Penta'
      ELSE 'Suzuki'
    END,
    'modelo', 'Modelo ' || (random() * 100 + 1)::INTEGER,
    'origen', CASE (random() * 3 + 1)::INTEGER
      WHEN 1 THEN 'Importado'
      WHEN 2 THEN 'Nacional'
      ELSE 'Mixto'
    END
  ) as extra_data;

-- Insertar productos desde la tabla temporal
INSERT INTO items (code, name, description, category_id, unit_id, extra)
SELECT
  tp.code,
  tp.name,
  tp.description,
  c.id as category_id,
  u.id as unit_id,
  tp.extra_data
FROM temp_products tp
JOIN categories c ON c.name = tp.category_name
JOIN units u ON u.code = tp.unit_code;

-- Crear algunos proyectos de prueba
INSERT INTO projects (code, name, status, start_date, end_date) VALUES
  ('PROJ-001', 'Restauración Velero Clásico', 'activo', '2024-01-15', '2024-06-30'),
  ('PROJ-002', 'Construcción Yate de Lujo', 'activo', '2024-02-01', '2024-12-31'),
  ('PROJ-003', 'Reparación Barco Pesquero', 'completado', '2023-10-01', '2024-02-28'),
  ('PROJ-004', 'Mantenimiento Flota Comercial', 'activo', '2024-03-01', '2024-08-31'),
  ('PROJ-005', 'Construcción Lancha Patrullera', 'planificado', '2024-05-01', '2024-11-30');

-- Generar algunos movimientos de stock aleatorios para productos existentes
INSERT INTO stock_movements (item_id, type, quantity, unit_price, supplier_id, project_id, responsible, notes, created_by)
SELECT
  i.id as item_id,
  CASE WHEN random() > 0.3 THEN 'entrada'::movement_type ELSE 'salida'::movement_type END as type,
  (random() * 100 + 1)::NUMERIC(14,3) as quantity,
  CASE WHEN random() > 0.7 THEN (random() * 50000 + 1000)::NUMERIC(14,2) ELSE NULL END as unit_price,
  (SELECT id FROM suppliers ORDER BY random() LIMIT 1) as supplier_id,
  (SELECT id FROM projects ORDER BY random() LIMIT 1) as project_id,
  'Usuario de Prueba' as responsible,
  CASE (random() * 3 + 1)::INTEGER
    WHEN 1 THEN 'Ingreso inicial'
    WHEN 2 THEN 'Compra regular'
    ELSE 'Consumo en proyecto'
  END as notes,
  'dc5d966a-958f-4857-bda8-fb26b7fda9d3'::UUID as created_by
FROM items i
CROSS JOIN generate_series(1, 3) as gs  -- 3 movimientos por producto
ORDER BY random()
LIMIT 15000;  -- Limitar a 15,000 movimientos para no sobrecargar

-- Limpiar tabla temporal
DROP TABLE temp_products;

-- Verificar que los datos se insertaron correctamente
SELECT
  'Categorías' as tabla,
  COUNT(*) as cantidad
FROM categories
UNION ALL
SELECT
  'Unidades' as tabla,
  COUNT(*) as cantidad
FROM units
UNION ALL
SELECT
  'Proveedores' as tabla,
  COUNT(*) as cantidad
FROM suppliers
UNION ALL
SELECT
  'Productos' as tabla,
  COUNT(*) as cantidad
FROM items
UNION ALL
SELECT
  'Proyectos' as tabla,
  COUNT(*) as cantidad
FROM projects
UNION ALL
SELECT
  'Movimientos' as tabla,
  COUNT(*) as cantidad
FROM stock_movements;
