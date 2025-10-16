-- Script para arreglar las políticas RLS problemáticas en app_users
-- Ejecutar en el SQL Editor de Supabase

-- Primero, eliminar las políticas problemáticas
DROP POLICY IF EXISTS "Admins can view all users" ON app_users;
DROP POLICY IF EXISTS "Admins can manage users" ON app_users;

-- Recrear las políticas de forma correcta

-- Política para que cualquier usuario autenticado pueda ver su propio perfil
-- (esta ya existe, pero la reforzamos)
DROP POLICY IF EXISTS "Users can view own profile" ON app_users;
CREATE POLICY "Users can view own profile" ON app_users
  FOR SELECT USING (auth.uid() = id);

-- Nueva política para admins que evita la referencia circular
-- Usamos una función personalizada para verificar el rol de admin
CREATE OR REPLACE FUNCTION is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM app_users
    WHERE id = user_id AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Política para que los admins puedan ver todos los usuarios
CREATE POLICY "Admins can view all users" ON app_users
  FOR SELECT USING (is_admin(auth.uid()));

-- Política para que los admins puedan gestionar usuarios
CREATE POLICY "Admins can manage users" ON app_users
  FOR ALL USING (is_admin(auth.uid()));

-- Verificar que las políticas estén aplicadas correctamente
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE tablename = 'app_users'
ORDER BY policyname;
