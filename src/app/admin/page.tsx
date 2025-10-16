'use client'

import { useState } from 'react'

export const dynamic = 'force-dynamic'
import Link from 'next/link'
import { useUser } from '@/lib/hooks'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Plus, Edit, Trash2 } from 'lucide-react'

type EntityType = 'categories' | 'units' | 'suppliers' | 'projects'

interface Entity {
  id: number
  name: string
  [key: string]: any
}

export default function AdminPage() {
  const { user } = useUser()
  const [activeTab, setActiveTab] = useState<EntityType>('categories')
  const [entities, setEntities] = useState<Entity[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingEntity, setEditingEntity] = useState<Entity | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    contact: '',
    phone: '',
    email: '',
    code: '',
    status: 'activo',
    start_date: '',
    end_date: ''
  })

  const tabs = [
    { id: 'categories' as EntityType, label: 'Categorías', fields: ['name', 'description'] },
    { id: 'units' as EntityType, label: 'Unidades', fields: ['code', 'name'] },
    { id: 'suppliers' as EntityType, label: 'Proveedores', fields: ['name', 'contact', 'phone', 'email'] },
    { id: 'projects' as EntityType, label: 'Proyectos', fields: ['code', 'name', 'status', 'start_date', 'end_date'] }
  ]

  const loadEntities = async (entityType: EntityType) => {
    setLoading(true)
    const { data } = await supabase
      .from(entityType)
      .select('*')
      .order('name')
    setEntities(data || [])
    setLoading(false)
  }

  const handleTabChange = (entityType: EntityType) => {
    setActiveTab(entityType)
    loadEntities(entityType)
    setShowForm(false)
    setEditingEntity(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const currentTab = tabs.find(tab => tab.id === activeTab)
      if (!currentTab) return

      const data: any = {}
      currentTab.fields.forEach(field => {
        if (formData[field as keyof typeof formData]) {
          data[field] = formData[field as keyof typeof formData]
        }
      })

      if (editingEntity) {
        // Update
        const { error } = await supabase
          .from(activeTab)
          .update(data)
          .eq('id', editingEntity.id)
        if (error) throw error
      } else {
        // Create
        const { error } = await supabase
          .from(activeTab)
          .insert(data)
        if (error) throw error
      }

      // Reset form and reload
      setFormData({
        name: '',
        description: '',
        contact: '',
        phone: '',
        email: '',
        code: '',
        status: 'activo',
        start_date: '',
        end_date: ''
      })
      setShowForm(false)
      setEditingEntity(null)
      loadEntities(activeTab)

    } catch (error: any) {
      alert('Error: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (entity: Entity) => {
    setEditingEntity(entity)
    setFormData({
      name: entity.name || '',
      description: entity.description || '',
      contact: entity.contact || '',
      phone: entity.phone || '',
      email: entity.email || '',
      code: entity.code || '',
      status: entity.status || 'activo',
      start_date: entity.start_date || '',
      end_date: entity.end_date || ''
    })
    setShowForm(true)
  }

  const handleDelete = async (entity: Entity) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este elemento?')) return

    try {
      const { error } = await supabase
        .from(activeTab)
        .delete()
        .eq('id', entity.id)
      if (error) throw error

      loadEntities(activeTab)
    } catch (error: any) {
      alert('Error: ' + error.message)
    }
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Acceso denegado</h1>
          <p className="text-gray-600">Solo los administradores pueden acceder a esta página.</p>
        </div>
      </div>
    )
  }

  const currentTab = tabs.find(tab => tab.id === activeTab)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-md mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">Administración</h1>
                <p className="text-sm text-gray-600">Gestionar datos maestros</p>
              </div>
            </div>
            <Button
              onClick={() => setShowForm(true)}
              size="sm"
            >
              <Plus className="h-4 w-4 mr-1" />
              Nuevo
            </Button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-md mx-auto px-4 py-4">
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-md mx-auto px-4 pb-6">
        {showForm ? (
          <div className="bg-white rounded-lg shadow-sm border p-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              {editingEntity ? 'Editar' : 'Nuevo'} {currentTab?.label.slice(0, -1)}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              {currentTab?.fields.map((field) => {
                if (field === 'description') {
                  return (
                    <div key={field}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Descripción
                      </label>
                      <textarea
                        value={formData[field as keyof typeof formData] as string}
                        onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                      />
                    </div>
                  )
                }

                if (field === 'status') {
                  return (
                    <div key={field}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Estado
                      </label>
                      <select
                        value={formData[field as keyof typeof formData] as string}
                        onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                        className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                      >
                        <option value="activo">Activo</option>
                        <option value="inactivo">Inactivo</option>
                        <option value="completado">Completado</option>
                      </select>
                    </div>
                  )
                }

                if (field.includes('date')) {
                  return (
                    <div key={field}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {field === 'start_date' ? 'Fecha de inicio' : 'Fecha de fin'}
                      </label>
                      <input
                        type="date"
                        value={formData[field as keyof typeof formData] as string}
                        onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                        className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                      />
                    </div>
                  )
                }

                return (
                  <div key={field}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {field === 'name' ? 'Nombre' :
                       field === 'code' ? 'Código' :
                       field === 'contact' ? 'Contacto' :
                       field === 'phone' ? 'Teléfono' :
                       field === 'email' ? 'Email' : field}
                      {field === 'name' || field === 'code' ? ' *' : ''}
                    </label>
                    <input
                      type={field === 'email' ? 'email' : 'text'}
                      value={formData[field as keyof typeof formData] as string}
                      onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                      className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                      required={field === 'name' || field === 'code'}
                    />
                  </div>
                )
              })}

              <div className="flex space-x-2">
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading ? 'Guardando...' : (editingEntity ? 'Actualizar' : 'Crear')}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowForm(false)
                    setEditingEntity(null)
                    setFormData({
                      name: '',
                      description: '',
                      contact: '',
                      phone: '',
                      email: '',
                      code: '',
                      status: 'activo',
                      start_date: '',
                      end_date: ''
                    })
                  }}
                  className="flex-1"
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </div>
        ) : (
          <div className="space-y-3">
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              </div>
            ) : entities.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No hay elementos registrados</p>
              </div>
            ) : (
              entities.map((entity) => (
                <div key={entity.id} className="bg-white rounded-lg shadow-sm border p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{entity.name}</h3>
                      {entity.description && (
                        <p className="text-sm text-gray-600 mt-1">{entity.description}</p>
                      )}
                      {entity.code && (
                        <p className="text-xs text-gray-500">Código: {entity.code}</p>
                      )}
                      {entity.contact && (
                        <p className="text-xs text-gray-500">Contacto: {entity.contact}</p>
                      )}
                      {entity.status && (
                        <span className={`inline-block px-2 py-1 text-xs rounded ${
                          entity.status === 'activo' ? 'bg-green-100 text-green-800' :
                          entity.status === 'completado' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {entity.status}
                        </span>
                      )}
                    </div>
                    <div className="flex space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(entity)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(entity)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}
