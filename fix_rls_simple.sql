-- Script simple para arreglar las políticas RLS
-- Copia SOLO las líneas SQL (sin los comentarios) al SQL Editor de Supabase

-- Eliminar TODAS las políticas existentes
DROP POLICY IF EXISTS "Users can view own profile" ON app_users;
DROP POLICY IF EXISTS "Admins can view all users" ON app_users;
DROP POLICY IF EXISTS "Admins can manage users" ON app_users;

-- Recrear solo la política básica que permite a los usuarios ver su propio perfil
CREATE POLICY "Users can view own profile" ON app_users
  FOR SELECT USING (auth.uid() = id);
