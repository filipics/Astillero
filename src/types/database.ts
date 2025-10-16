// Tipos para la base de datos (duplicado de supabase.ts para conveniencia)

export type AppRole = 'admin' | 'operario' | 'lectura'
export type MovementType = 'entrada' | 'salida'

export interface AppUser {
  id: string
  name: string
  role: AppRole
  created_at: string
}

export interface Category {
  id: number
  name: string
  description: string | null
}

export interface Unit {
  id: number
  code: string
  name: string
}

export interface Supplier {
  id: number
  name: string
  contact: string | null
  phone: string | null
  email: string | null
}

export interface Project {
  id: number
  code: string | null
  name: string
  status: string
  start_date: string | null
  end_date: string | null
}

export interface Item {
  id: number
  code: string
  name: string
  description: string | null
  category_id: number | null
  unit_id: number
  is_active: boolean
  extra: any | null
  created_at: string
}

export interface StockMovement {
  id: number
  item_id: number
  type: MovementType
  quantity: number
  unit_price: number | null
  supplier_id: number | null
  project_id: number | null
  serial_lot: string | null
  responsible: string | null
  notes: string | null
  occurred_at: string
  created_by: string
}

export interface InventoryItem {
  item_id: number
  code: string
  name: string
  stock: number
  last_movement_at: string | null
}

// Tipos para formularios
export interface MovementFormData {
  item_id: number
  type: MovementType
  quantity: number
  unit_price?: number
  supplier_id?: number
  project_id?: number
  serial_lot?: string
  responsible?: string
  notes?: string
  occurred_at: string
}

export interface ItemFormData {
  code: string
  name: string
  description?: string
  category_id?: number
  unit_id: number
}

export interface SupplierFormData {
  name: string
  contact?: string
  phone?: string
  email?: string
}

export interface ProjectFormData {
  code?: string
  name: string
  status?: string
  start_date?: string
  end_date?: string
}

// Tipos para reportes
export interface InventoryReport {
  total_items: number
  total_value: number
  low_stock_items: number
  recent_movements: number
}

export interface MovementReport {
  period: string
  entradas: number
  salidas: number
  total_value: number
}

export interface SupplierReport {
  supplier_id: number
  supplier_name: string
  total_purchases: number
  total_value: number
  last_purchase: string
}

export interface ProjectCost {
  project_id: number
  project_name: string
  total_cost: number
  item_count: number
}
