import { useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from './supabase'
import { AppUser, InventoryItem, Category, Unit, Supplier, Project } from '@/types/database'

// Hook para obtener el usuario actual
export function useUser() {
  const [user, setUser] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Si Supabase no está configurado, no intentar obtener usuario
    if (!isSupabaseConfigured()) {
      setLoading(false)
      return
    }

    // Obtener usuario inicial
    const getUser = async () => {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser()
        if (authUser) {
          const { data } = await supabase
            .from('app_users')
            .select('*')
            .eq('id', authUser.id)
            .single()
          setUser(data)
        }
      } catch (error) {
        console.error('Error getting user:', error)
      }
      setLoading(false)
    }

    getUser()

    // Escuchar cambios de autenticación
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          try {
            const { data } = await supabase
              .from('app_users')
              .select('*')
              .eq('id', session.user.id)
              .single()
            setUser(data)
          } catch (error) {
            console.error('Error getting user profile:', error)
          }
        } else {
          setUser(null)
        }
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  return { user, loading }
}

// Hook para obtener inventario
export function useInventory(search = '', categoryId?: number) {
  const [items, setItems] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchInventory = async () => {
      setLoading(true)
      let query = supabase
        .from('v_inventory')
        .select('*')
        .order('name')

      if (search) {
        query = query.ilike('name', `%${search}%`)
      }

      if (categoryId) {
        // Para filtrar por categoría necesitamos join con items
        const { data } = await supabase
          .from('items')
          .select(`
            id,
            category_id,
            v_inventory!inner(*)
          `)
          .eq('category_id', categoryId)
          .eq('is_active', true)

        if (data) {
          const inventoryData = data.map(item => item.v_inventory).flat()
          setItems(inventoryData)
        }
      } else {
        const { data } = await query
        setItems(data || [])
      }

      setLoading(false)
    }

    fetchInventory()
  }, [search, categoryId])

  return { items, loading }
}

// Hook para obtener datos maestros
export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCategories = async () => {
      const { data } = await supabase
        .from('categories')
        .select('*')
        .order('name')
      setCategories(data || [])
      setLoading(false)
    }

    fetchCategories()
  }, [])

  return { categories, loading }
}

export function useUnits() {
  const [units, setUnits] = useState<Unit[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUnits = async () => {
      const { data } = await supabase
        .from('units')
        .select('*')
        .order('name')
      setUnits(data || [])
      setLoading(false)
    }

    fetchUnits()
  }, [])

  return { units, loading }
}

export function useSuppliers() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSuppliers = async () => {
      const { data } = await supabase
        .from('suppliers')
        .select('*')
        .order('name')
      setSuppliers(data || [])
      setLoading(false)
    }

    fetchSuppliers()
  }, [])

  return { suppliers, loading }
}

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProjects = async () => {
      const { data } = await supabase
        .from('projects')
        .select('*')
        .order('name')
      setProjects(data || [])
      setLoading(false)
    }

    fetchProjects()
  }, [])

  return { projects, loading }
}
