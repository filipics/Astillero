-- Esquema de base de datos para sistema de inventario de astillero
-- Ejecutar en el SQL Editor de Supabase

-- Extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tipos enumerados
CREATE TYPE app_role AS ENUM ('admin', 'operario', 'lectura');
CREATE TYPE movement_type AS ENUM ('entrada', 'salida');

-- Tabla de usuarios de la aplicación
CREATE TABLE app_users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role app_role NOT NULL DEFAULT 'operario',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabla de categorías de materiales
CREATE TABLE categories (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT
);

-- Tabla de unidades de medida
CREATE TABLE units (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL
);

-- Tabla de proveedores
CREATE TABLE suppliers (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  contact TEXT,
  phone TEXT,
  email TEXT
);

-- Tabla de proyectos/barcos
CREATE TABLE projects (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code TEXT UNIQUE,
  name TEXT NOT NULL,
  status TEXT DEFAULT 'activo',
  start_date DATE,
  end_date DATE
);

-- Tabla de items/materiales
CREATE TABLE items (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  category_id BIGINT REFERENCES categories(id),
  unit_id BIGINT NOT NULL REFERENCES units(id),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  extra JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabla de movimientos de stock
CREATE TABLE stock_movements (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  item_id BIGINT NOT NULL REFERENCES items(id),
  type movement_type NOT NULL,
  quantity NUMERIC(14,3) NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(14,2),
  supplier_id BIGINT REFERENCES suppliers(id),
  project_id BIGINT REFERENCES projects(id),
  serial_lot TEXT,
  responsible TEXT,
  notes TEXT,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID NOT NULL REFERENCES app_users(id)
);

-- Vista para inventario actual
CREATE VIEW v_inventory AS
SELECT
  i.id AS item_id,
  i.code,
  i.name,
  COALESCE(SUM(CASE WHEN m.type = 'entrada' THEN m.quantity ELSE -m.quantity END), 0) AS stock,
  MAX(m.occurred_at) AS last_movement_at
FROM items i
LEFT JOIN stock_movements m ON m.item_id = i.id
GROUP BY i.id, i.code, i.name;

-- Índices para rendimiento
CREATE INDEX idx_mov_item_date ON stock_movements(item_id, occurred_at DESC);
CREATE INDEX idx_mov_project ON stock_movements(project_id);
CREATE INDEX idx_mov_supplier ON stock_movements(supplier_id);
CREATE INDEX idx_mov_type_date ON stock_movements(type, occurred_at DESC);
CREATE INDEX idx_items_name ON items USING GIN (to_tsvector('spanish', COALESCE(name, '') || ' ' || COALESCE(description, '')));
CREATE INDEX idx_items_category ON items(category_id);
CREATE INDEX idx_items_active ON items(is_active) WHERE is_active = true;

-- Políticas de seguridad (RLS)
ALTER TABLE app_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE units ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;

-- Políticas para app_users (solo el propio usuario puede ver/modificar su perfil, admin ve todo)
CREATE POLICY "Users can view own profile" ON app_users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Admins can view all users" ON app_users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM app_users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can manage users" ON app_users
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM app_users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Políticas para tablas de datos maestros (lectura para todos autenticados, escritura para admin/operario)
CREATE POLICY "Authenticated users can read categories" ON categories
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins and operators can manage categories" ON categories
  FOR ALL TO authenticated USING (
    EXISTS (
      SELECT 1 FROM app_users
      WHERE id = auth.uid() AND role IN ('admin', 'operario')
    )
  );

CREATE POLICY "Authenticated users can read units" ON units
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage units" ON units
  FOR ALL TO authenticated USING (
    EXISTS (
      SELECT 1 FROM app_users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Authenticated users can read suppliers" ON suppliers
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins and operators can manage suppliers" ON suppliers
  FOR ALL TO authenticated USING (
    EXISTS (
      SELECT 1 FROM app_users
      WHERE id = auth.uid() AND role IN ('admin', 'operario')
    )
  );

CREATE POLICY "Authenticated users can read projects" ON projects
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins and operators can manage projects" ON projects
  FOR ALL TO authenticated USING (
    EXISTS (
      SELECT 1 FROM app_users
      WHERE id = auth.uid() AND role IN ('admin', 'operario')
    )
  );

CREATE POLICY "Authenticated users can read items" ON items
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins and operators can manage items" ON items
  FOR ALL TO authenticated USING (
    EXISTS (
      SELECT 1 FROM app_users
      WHERE id = auth.uid() AND role IN ('admin', 'operario')
    )
  );

-- Políticas para movimientos de stock
CREATE POLICY "Authenticated users can read stock movements" ON stock_movements
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins and operators can manage stock movements" ON stock_movements
  FOR ALL TO authenticated USING (
    EXISTS (
      SELECT 1 FROM app_users
      WHERE id = auth.uid() AND role IN ('admin', 'operario')
    )
  );

-- Función para crear usuario automáticamente al registrarse
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.app_users (id, name, role)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'name', NEW.email), 'operario');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para crear perfil de usuario
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Datos iniciales
INSERT INTO units (code, name) VALUES
  ('kg', 'Kilogramo'),
  ('m', 'Metro'),
  ('u', 'Unidad'),
  ('l', 'Litro'),
  ('m2', 'Metro cuadrado');

INSERT INTO categories (name, description) VALUES
  ('Madera', 'Maderas y tablones'),
  ('Velas', 'Velas y accesorios'),
  ('Mástiles', 'Mástiles y botavaras'),
  ('Cabuyería', 'Cables y cabos'),
  ('Electrónica', 'Componentes electrónicos'),
  ('Herramientas', 'Herramientas y equipos'),
  ('Pinturas', 'Pinturas y acabados'),
  ('Accesorios', 'Accesorios diversos');
