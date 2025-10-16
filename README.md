# Sistema de Inventario para Astillero

Aplicación web completa para gestión de inventario de astillero, diseñada específicamente para entornos móviles con interfaz simple y intuitiva.

## 🎯 Características Principales

- **Interfaz móvil-first**: Optimizada para uso en smartphones y tablets
- **Autenticación segura**: Sistema de usuarios con roles (admin, operario, lectura)
- **Gestión completa**: Entradas, salidas, inventario, reportes y administración
- **Exportación a Excel**: Todos los datos se pueden exportar fácilmente
- **Reportes visuales**: Gráficos interactivos con Recharts
- **Base de datos robusta**: PostgreSQL con Supabase
- **100% gratuito**: Hosting en Vercel + Supabase con planes gratuitos

## 🚀 Inicio Rápido

### 1. Configurar Supabase (Base de datos)

1. Ve a [supabase.com](https://supabase.com) y crea una cuenta gratuita
2. Crea un nuevo proyecto
3. Ve a **Settings > API** y copia:
   - Project URL
   - Anon public key

### 2. Configurar el proyecto

```bash
# Clonar o descargar el proyecto
# Instalar dependencias
npm install

# Crear archivo de variables de entorno
cp .env.example .env.local
```

Edita `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=tu_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_supabase_anon_key
```

### 3. Configurar base de datos

1. Ve al **SQL Editor** de Supabase
2. Copia y pega todo el contenido de `database/schema.sql`
3. Ejecuta el script

### 4. Configurar autenticación

En Supabase Dashboard:
1. Ve a **Authentication > Settings**
2. Configura **Site URL**: `http://localhost:3000` (desarrollo)
3. En **Users** crea usuarios manualmente o permite registro automático

### 5. Ejecutar el proyecto

```bash
npm run dev
```

Ve a `http://localhost:3000` e inicia sesión.

## 📱 Funcionalidades

### 👥 Gestión de Usuarios
- **Admin**: Acceso completo a todas las funciones
- **Operario**: Registrar entradas/salidas, ver inventario y reportes
- **Lectura**: Solo visualización de datos

### 📊 Módulos Principales

#### Registrar Entrada
- Crear nuevos materiales o seleccionar existentes
- Registrar proveedor, cantidad, precio, lote/serie
- Fecha y hora personalizable

#### Registrar Salida
- Solo materiales con stock disponible
- Asociación opcional a proyectos/barcos
- Control de stock automático

#### Ver Inventario
- Lista de todos los materiales con stock actual
- Búsqueda y filtrado por categoría
- Exportación a Excel

#### Reportes
- **Movimientos**: Tendencia de entradas/salidas en el tiempo
- **Categorías**: Distribución del stock por categoría
- **Proveedores**: Análisis de compras por proveedor
- Todos los gráficos exportables a Excel

#### Historial
- Registro completo de todos los movimientos
- Filtros avanzados por fecha, tipo, proveedor, proyecto
- Exportación detallada a Excel

#### Administración
- Gestionar categorías, unidades, proveedores, proyectos
- Interfaz simple para modificar datos maestros

## 🎨 Interfaz de Usuario

- **Diseño móvil-first**: Optimizado para pantallas pequeñas
- **Navegación intuitiva**: Dashboard central con accesos directos
- **Formularios simples**: Campos grandes, etiquetas claras
- **Feedback visual**: Colores para estados (stock alto/medio/bajo)
- **Accesibilidad**: Contraste adecuado, tamaños de toque óptimos

## 📈 Reportes y Análisis

### Gráficos Disponibles
- **Líneas**: Tendencia de movimientos diarios
- **Barras**: Comparación entre proveedores
- **Circular**: Distribución por categorías

### Exportaciones
- **Excel**: Formato nativo con fórmulas y formato
- **Filtros**: Exportar datos filtrados
- **Históricos**: Rangos de fechas personalizables

## 🗄️ Estructura de Base de Datos

### Tablas Principales
- `app_users`: Usuarios del sistema con roles
- `categories`: Categorías de materiales
- `units`: Unidades de medida (kg, m, u, l, m²)
- `items`: Materiales del inventario
- `suppliers`: Proveedores
- `projects`: Proyectos/barcos
- `stock_movements`: Movimientos de entrada/salida

### Vistas
- `v_inventory`: Inventario actual calculado automáticamente

## 🚀 Despliegue en Producción

### Vercel + Supabase

1. **Subir código a GitHub**
2. **Conectar a Vercel**:
   - Crea cuenta en [vercel.com](https://vercel.com)
   - Importa tu repositorio
   - Configura variables de entorno
3. **Actualizar Supabase**:
   - Cambia Site URL en Authentication settings
   - Tu dominio de Vercel (ej: `https://tu-app.vercel.app`)

### Costos
- **Vercel**: Plan gratuito incluye todo lo necesario
- **Supabase**: 500MB database, 50MB file storage gratis
- **Dominio**: Opcional, puedes usar subdominio gratuito

## 🔧 Personalización

### Agregar Campos Personalizados
La tabla `items` tiene un campo `extra JSONB` para campos adicionales sin migraciones.

### Nuevas Categorías/Unidades
Se pueden agregar fácilmente desde la interfaz de administración.

### Modificar Roles
Los permisos están definidos en el código, pero se pueden extender.

## 🐛 Solución de Problemas

### Error de conexión a Supabase
- Verifica las variables de entorno
- Confirma que las URLs de Supabase sean correctas

### Problemas de autenticación
- Verifica configuración de Site URL en Supabase
- Confirma que los usuarios estén confirmados

### Lentitud
- La aplicación está optimizada para móviles
- Los índices de base de datos mejoran el rendimiento

## 📞 Soporte

Este sistema está diseñado para ser:
- **Simple**: Interfaz intuitiva sin capacitación
- **Robusto**: Validaciones y controles de integridad
- **Escalable**: Arquitectura preparada para crecimiento
- **Mantenible**: Código limpio y bien documentado

Para personalizaciones específicas, el código es completamente modificable y extensible.
