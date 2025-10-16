'use client'

import { useState } from 'react'

export const dynamic = 'force-dynamic'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useUser, useSuppliers, useUnits, useCategories } from '@/lib/hooks'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Save } from 'lucide-react'
import { MovementFormData } from '@/types/database'

export default function EntradasPage() {
  const { user } = useUser()
  const { suppliers } = useSuppliers()
  const { units } = useUnits()
  const { categories } = useCategories()
  const router = useRouter()

  const [formData, setFormData] = useState<MovementFormData>({
    item_id: 0,
    type: 'entrada',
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

  const [newItem, setNewItem] = useState({
    code: '',
    name: '',
    description: '',
    category_id: '',
    unit_id: ''
  })
  const [showNewItemForm, setShowNewItemForm] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess(false)

    try {
      // Si es un item nuevo, crearlo primero
      let itemId = formData.item_id
      if (showNewItemForm && newItem.code && newItem.name) {
        const { data: itemData, error: itemError } = await supabase
          .from('items')
          .insert({
            code: newItem.code,
            name: newItem.name,
            description: newItem.description || null,
            category_id: newItem.category_id ? parseInt(newItem.category_id) : null,
            unit_id: parseInt(newItem.unit_id)
          })
          .select('id')
          .single()

        if (itemError) throw itemError
        itemId = itemData.id
      }

      // Crear el movimiento
      const { error: movementError } = await supabase
        .from('stock_movements')
        .insert({
          item_id: itemId,
          type: 'entrada',
          quantity: formData.quantity,
          unit_price: formData.unit_price || null,
          supplier_id: formData.supplier_id || null,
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
        type: 'entrada',
        quantity: 0,
        unit_price: undefined,
        supplier_id: undefined,
        project_id: undefined,
        serial_lot: '',
        responsible: '',
        notes: '',
        occurred_at: new Date().toISOString().slice(0, 16)
      })
      setNewItem({
        code: '',
        name: '',
        description: '',
        category_id: '',
        unit_id: ''
      })
      setShowNewItemForm(false)

    } catch (err: any) {
      setError(err.message || 'Error al registrar la entrada')
    } finally {
      setLoading(false)
    }
  }

  if (!user || (user.role !== 'admin' && user.role !== 'operario')) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Acceso denegado</h1>
          <p className="text-gray-600">No tienes permisos para registrar entradas.</p>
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
              <h1 className="text-lg font-semibold text-gray-900">Registrar Entrada</h1>
              <p className="text-sm text-gray-600">Agregar materiales al inventario</p>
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
              Material
            </label>
            {!showNewItemForm ? (
              <div className="space-y-2">
                <select
                  value={formData.item_id || ''}
                  onChange={(e) => setFormData({ ...formData, item_id: parseInt(e.target.value) || 0 })}
                  className="w-full h-12 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                  required={!showNewItemForm}
                >
                  <option value="">Seleccionar material...</option>
                  {/* Aquí irían las opciones de items existentes */}
                </select>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowNewItemForm(true)}
                  className="w-full"
                >
                  Nuevo material
                </Button>
              </div>
            ) : (
              <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Código *
                  </label>
                  <input
                    type="text"
                    value={newItem.code}
                    onChange={(e) => setNewItem({ ...newItem, code: e.target.value })}
                    className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    value={newItem.name}
                    onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                    className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Descripción
                  </label>
                  <input
                    type="text"
                    value={newItem.description}
                    onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                    className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Categoría
                  </label>
                  <select
                    value={newItem.category_id}
                    onChange={(e) => setNewItem({ ...newItem, category_id: e.target.value })}
                    className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                  >
                    <option value="">Seleccionar categoría...</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Unidad *
                  </label>
                  <select
                    value={newItem.unit_id}
                    onChange={(e) => setNewItem({ ...newItem, unit_id: e.target.value })}
                    className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                    required
                  >
                    <option value="">Seleccionar unidad...</option>
                    {units.map((unit) => (
                      <option key={unit.id} value={unit.id}>
                        {unit.name} ({unit.code})
                      </option>
                    ))}
                  </select>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowNewItemForm(false)}
                  className="w-full"
                >
                  Cancelar
                </Button>
              </div>
            )}
          </div>

          {/* Quantity and Price */}
          <div className="grid grid-cols-2 gap-4">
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
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Precio unitario
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.unit_price || ''}
                onChange={(e) => setFormData({ ...formData, unit_price: parseFloat(e.target.value) || undefined })}
                className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
              />
            </div>
          </div>

          {/* Supplier */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Proveedor
            </label>
            <select
              value={formData.supplier_id || ''}
              onChange={(e) => setFormData({ ...formData, supplier_id: parseInt(e.target.value) || undefined })}
              className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
            >
              <option value="">Seleccionar proveedor...</option>
              {suppliers.map((supplier) => (
                <option key={supplier.id} value={supplier.id}>
                  {supplier.name}
                </option>
              ))}
            </select>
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

          {/* Responsible */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Responsable
            </label>
            <input
              type="text"
              value={formData.responsible}
              onChange={(e) => setFormData({ ...formData, responsible: e.target.value })}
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
              <p className="text-green-600 text-sm">Entrada registrada exitosamente</p>
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={loading}
            className="w-full h-12 text-lg"
          >
            <Save className="h-5 w-5 mr-2" />
            {loading ? 'Registrando...' : 'Registrar Entrada'}
          </Button>
        </form>
      </div>
    </div>
  )
}
