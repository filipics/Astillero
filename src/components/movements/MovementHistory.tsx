'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { formatDateTime, formatCurrency } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Download, Filter } from 'lucide-react'
import { exportMovementsToExcel } from '@/utils/export'

interface MovementHistoryProps {
  itemId?: number
  limit?: number
  showFilters?: boolean
}

export default function MovementHistory({
  itemId,
  limit = 50,
  showFilters = true
}: MovementHistoryProps) {
  const [movements, setMovements] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    type: '',
    startDate: '',
    endDate: '',
    supplier: '',
    project: ''
  })

  const loadMovements = useCallback(async () => {
    setLoading(true)
    let query = supabase
      .from('stock_movements')
      .select(`
        *,
        items(code, name, categories(name), units(code, name)),
        suppliers(name),
        projects(name),
        app_users(name)
      `)
      .order('occurred_at', { ascending: false })
      .limit(limit)

    if (itemId) {
      query = query.eq('item_id', itemId)
    }

    if (filters.type) {
      query = query.eq('type', filters.type)
    }

    if (filters.startDate) {
      query = query.gte('occurred_at', filters.startDate)
    }

    if (filters.endDate) {
      query = query.lte('occurred_at', filters.endDate + 'T23:59:59')
    }

    if (filters.supplier) {
      query = query.ilike('suppliers.name', `%${filters.supplier}%`)
    }

    if (filters.project) {
      query = query.ilike('projects.name', `%${filters.project}%`)
    }

    const { data } = await query
    setMovements(data || [])
    setLoading(false)
  }, [itemId, filters, limit])

  useEffect(() => {
    loadMovements()
  }, [loadMovements])

  const handleExport = () => {
    const filename = itemId
      ? `historial_${movements[0]?.items?.code || 'item'}_${new Date().toISOString().split('T')[0]}.xlsx`
      : `historial_movimientos_${new Date().toISOString().split('T')[0]}.xlsx`
    exportMovementsToExcel(movements, filename)
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      {showFilters && (
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Filtros</h3>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4 mr-1" />
              Excel
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipo
              </label>
              <select
                value={filters.type}
                onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
              >
                <option value="">Todos</option>
                <option value="entrada">Entradas</option>
                <option value="salida">Salidas</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Desde
              </label>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Hasta
              </label>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
              />
            </div>

            {!itemId && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Proveedor
                  </label>
                  <input
                    type="text"
                    value={filters.supplier}
                    onChange={(e) => setFilters({ ...filters, supplier: e.target.value })}
                    className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                    placeholder="Buscar proveedor..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Proyecto
                  </label>
                  <input
                    type="text"
                    value={filters.project}
                    onChange={(e) => setFilters({ ...filters, project: e.target.value })}
                    className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                    placeholder="Buscar proyecto..."
                  />
                </div>
              </>
            )}
          </div>

          <div className="mt-4 flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setFilters({
                type: '',
                startDate: '',
                endDate: '',
                supplier: '',
                project: ''
              })}
            >
              Limpiar filtros
            </Button>
          </div>
        </div>
      )}

      {/* Movements List */}
      <div className="space-y-3">
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        ) : movements.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No se encontraron movimientos</p>
          </div>
        ) : (
          movements.map((movement) => (
            <div key={movement.id} className="bg-white rounded-lg shadow-sm border p-4">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center space-x-2">
                  <span className={`inline-block px-2 py-1 text-xs font-medium rounded ${
                    movement.type === 'entrada'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {movement.type === 'entrada' ? 'Entrada' : 'Salida'}
                  </span>
                  <span className="text-sm text-gray-600">
                    {formatDateTime(movement.occurred_at)}
                  </span>
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {movement.quantity} {movement.items?.units?.code || 'u'}
                </span>
              </div>

              <div className="space-y-2">
                {!itemId && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Material:</span>
                    <span className="text-sm font-medium">
                      {movement.items?.name} ({movement.items?.code})
                    </span>
                  </div>
                )}

                {movement.unit_price && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Precio unitario:</span>
                    <span className="text-sm font-medium">
                      {formatCurrency(movement.unit_price)}
                    </span>
                  </div>
                )}

                {movement.suppliers?.name && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Proveedor:</span>
                    <span className="text-sm">{movement.suppliers.name}</span>
                  </div>
                )}

                {movement.projects?.name && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Proyecto:</span>
                    <span className="text-sm">{movement.projects.name}</span>
                  </div>
                )}

                {movement.responsible && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Responsable:</span>
                    <span className="text-sm">{movement.responsible}</span>
                  </div>
                )}

                {movement.serial_lot && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Lote/Serie:</span>
                    <span className="text-sm">{movement.serial_lot}</span>
                  </div>
                )}

                {movement.notes && (
                  <div>
                    <span className="text-sm text-gray-600">Notas:</span>
                    <p className="text-sm mt-1">{movement.notes}</p>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
