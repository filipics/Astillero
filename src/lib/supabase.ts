import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key'

// --- INICIO DEL CÓDIGO DE DEPURACIÓN ---
console.log("---[ Diagnóstico de Variables de Entorno ]---");
console.log("URL de Supabase leída:", process.env.NEXT_PUBLIC_SUPABASE_URL);
console.log("ANON KEY leída:", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? "Sí, recibida" : "No, es nula o vacía");
console.log("---------------------------------------------");
// --- FIN DEL CÓDIGO DE DEPURACIÓN ---

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

// Función auxiliar para verificar si Supabase está configurado correctamente
export const isSupabaseConfigured = () => {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://placeholder.supabase.co')
}

// Tipos de utilidad para las tablas
export type Database = {
  public: {
    Tables: {
      app_users: {
        Row: {
          id: string
          name: string
          role: 'admin' | 'operario' | 'lectura'
          created_at: string
        }
        Insert: {
          id: string
          name: string
          role?: 'admin' | 'operario' | 'lectura'
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          role?: 'admin' | 'operario' | 'lectura'
          created_at?: string
        }
      }
      categories: {
        Row: {
          id: number
          name: string
          description: string | null
        }
        Insert: {
          id?: number
          name: string
          description?: string | null
        }
        Update: {
          id?: number
          name?: string
          description?: string | null
        }
      }
      units: {
        Row: {
          id: number
          code: string
          name: string
        }
        Insert: {
          id?: number
          code: string
          name: string
        }
        Update: {
          id?: number
          code?: string
          name?: string
        }
      }
      suppliers: {
        Row: {
          id: number
          name: string
          contact: string | null
          phone: string | null
          email: string | null
        }
        Insert: {
          id?: number
          name: string
          contact?: string | null
          phone?: string | null
          email?: string | null
        }
        Update: {
          id?: number
          name?: string
          contact?: string | null
          phone?: string | null
          email?: string | null
        }
      }
      projects: {
        Row: {
          id: number
          code: string | null
          name: string
          status: string
          start_date: string | null
          end_date: string | null
        }
        Insert: {
          id?: number
          code?: string | null
          name: string
          status?: string
          start_date?: string | null
          end_date?: string | null
        }
        Update: {
          id?: number
          code?: string | null
          name?: string
          status?: string
          start_date?: string | null
          end_date?: string | null
        }
      }
      items: {
        Row: {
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
        Insert: {
          id?: number
          code: string
          name: string
          description?: string | null
          category_id?: number | null
          unit_id: number
          is_active?: boolean
          extra?: any | null
          created_at?: string
        }
        Update: {
          id?: number
          code?: string
          name?: string
          description?: string | null
          category_id?: number | null
          unit_id?: number
          is_active?: boolean
          extra?: any | null
          created_at?: string
        }
      }
      stock_movements: {
        Row: {
          id: number
          item_id: number
          type: 'entrada' | 'salida'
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
        Insert: {
          id?: number
          item_id: number
          type: 'entrada' | 'salida'
          quantity: number
          unit_price?: number | null
          supplier_id?: number | null
          project_id?: number | null
          serial_lot?: string | null
          responsible?: string | null
          notes?: string | null
          occurred_at?: string
          created_by: string
        }
        Update: {
          id?: number
          item_id?: number
          type?: 'entrada' | 'salida'
          quantity?: number
          unit_price?: number | null
          supplier_id?: number | null
          project_id?: number | null
          serial_lot?: string | null
          responsible?: string | null
          notes?: string | null
          occurred_at?: string
          created_by?: string
        }
      }
    }
    Views: {
      v_inventory: {
        Row: {
          item_id: number
          code: string
          name: string
          stock: number
          last_movement_at: string | null
        }
      }
    }
  }
}
