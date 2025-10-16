'use client'

import { useState } from 'react'

export const dynamic = 'force-dynamic'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useUser, useProjects } from '@/lib/hooks'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Save } from 'lucide-react'
import { MovementFormData } from '@/types/database'

export default function SalidasPage() {
  const { user } = useUser()
  const { projects } = useProjects()
  const router = useRouter()

  const [formData, setFormData] = useState<MovementFormData>({
    item_id: 0,
    type: 'salida',
    quantity: 0,
    unit_price: undefined,
    supplier_id: undefined,
    project_id: undefined,
    serial_lot: '',
    responsible: '',
    notes: '',
    occurred_at: new Date().toISOString().slice(0, 16)
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [availableItems, setAvailableItems] = useState<any[]>([])

  // Cargar items disponibles cuando se monta el componente
  useState(() => {
    const loadAvailableItems = async () => {
      const { data } = await supabase
        .from('v_inventory')
        .select('*')
        .gt('stock', 0)
        .order('name')
      setAvailableItems(data || [])
    }
    loadAvailableItems()
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess(false)

    try {
      // Verificar stock disponible
      const selectedItem = availableItems.find(item => item.item_id === formData.item_id)
      if (!selectedItem || selectedItem.stock < formData.quantity) {
        throw new Error('Stock insuficiente para esta salida')
      }

      // Crear el movimiento
      const { error: movementError } = await supabase
        .from('stock_movements')
        .insert({
          item_id: formData.item_id,
          type: 'salida',
          quantity: formData.quantity,
          unit_price: formData.unit_price || null,
          supplier_id: formData.supplier_id || null,
          project_id: formData.project_id || null,
          serial_lot: formData.serial_lot || null,
          responsible: formData.responsible || null,
          notes: formData.notes || null,
          occurred_at: formData.occurred_at,
          created_by: user?.id
        })

      if (movementError) throw movementError

      setSuccess(true)
      // Reset form
      setFormData({
        item_id: 0,
        type: 'salida',
        quantity: 0,
        unit_price: undefined,
        supplier_id: undefined,
        project_id: undefined,
        serial_lot: '',
        responsible: '',
        notes: '',
        occurred_at: new Date().toISOString().slice(0, 16)
      })

      // Recargar items disponibles
      const { data } = await supabase
        .from('v_inventory')
        .select('*')
        .gt('stock', 0)
        .order('name')
      setAvailableItems(data || [])

    } catch (err: any) {
      setError(err.message || 'Error al registrar la salida')
    } finally {
      setLoading(false)
    }
  }

  if (!user || (user.role !== 'admin' && user.role !== 'operario')) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Acceso denegado</h1>
          <p className="text-gray-600">No tienes permisos para registrar salidas.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-md mx-auto px-4 py-4">
          <div className="flex items-center space-x-4">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Registrar Salida</h1>
              <p className="text-sm text-gray-600">Retirar materiales del inventario</p>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-md mx-auto px-4 py-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Item Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Material *
            </label>
            <select
              value={formData.item_id || ''}
              onChange={(e) => setFormData({ ...formData, item_id: parseInt(e.target.value) || 0 })}
              className="w-full h-12 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
              required
            >
              <option value="">Seleccionar material...</option>
              {availableItems.map((item) => (
                <option key={item.item_id} value={item.item_id}>
                  {item.name} (Stock: {item.stock})
                </option>
              ))}
            </select>
            {availableItems.length === 0 && (
              <p className="text-sm text-gray-500 mt-1">No hay materiales con stock disponible</p>
            )}
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cantidad *
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.quantity || ''}
              onChange={(e) => setFormData({ ...formData, quantity: parseFloat(e.target.value) || 0 })}
              className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
              required
            />
          </div>

          {/* Project */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Proyecto/Barco
            </label>
            <select
              value={formData.project_id || ''}
              onChange={(e) => setFormData({ ...formData, project_id: parseInt(e.target.value) || undefined })}
              className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
            >
              <option value="">Seleccionar proyecto (opcional)...</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          {/* Unit Price (optional for cost tracking) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Precio unitario (opcional)
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.unit_price || ''}
              onChange={(e) => setFormData({ ...formData, unit_price: parseFloat(e.target.value) || undefined })}
              className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
            />
          </div>

          {/* Responsible */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Responsable *
            </label>
            <input
              type="text"
              value={formData.responsible}
              onChange={(e) => setFormData({ ...formData, responsible: e.target.value })}
              className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
              required
            />
          </div>

          {/* Serial/Lot */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Lote/Número de serie
            </label>
            <input
              type="text"
              value={formData.serial_lot}
              onChange={(e) => setFormData({ ...formData, serial_lot: e.target.value })}
              className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
            />
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fecha y hora *
            </label>
            <input
              type="datetime-local"
              value={formData.occurred_at}
              onChange={(e) => setFormData({ ...formData, occurred_at: e.target.value })}
              className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
              required
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notas
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
            />
          </div>

          {/* Error/Success Messages */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {success && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-600 text-sm">Salida registrada exitosamente</p>
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={loading || availableItems.length === 0}
            className="w-full h-12 text-lg"
          >
            <Save className="h-5 w-5 mr-2" />
            {loading ? 'Registrando...' : 'Registrar Salida'}
          </Button>
        </form>
      </div>
    </div>
  )
}
