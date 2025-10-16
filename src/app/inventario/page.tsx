'use client'

import { useState } from 'react'

export const dynamic = 'force-dynamic'
import Link from 'next/link'
import { useInventory, useCategories } from '@/lib/hooks'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Search, Download, Filter } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import * as XLSX from 'xlsx'

export default function InventarioPage() {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>()
  const { items, loading } = useInventory(search, selectedCategory)
  const { categories } = useCategories()

  const exportToExcel = () => {
    const data = items.map(item => ({
      'Código': item.code,
      'Nombre': item.name,
      'Stock': item.stock,
      'Último Movimiento': item.last_movement_at ? new Date(item.last_movement_at).toLocaleDateString('es-AR') : 'N/A'
    }))

    const ws = XLSX.utils.json_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Inventario')
    XLSX.writeFile(wb, `inventario_${new Date().toISOString().split('T')[0]}.xlsx`)
  }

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
                <h1 className="text-lg font-semibold text-gray-900">Inventario</h1>
                <p className="text-sm text-gray-600">Stock actual de materiales</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={exportToExcel}
              disabled={items.length === 0}
            >
              <Download className="h-4 w-4 mr-1" />
              Excel
            </Button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="max-w-md mx-auto px-4 py-4">
        <div className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar materiales..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-10 pl-10 pr-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
            />
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={selectedCategory || ''}
              onChange={(e) => setSelectedCategory(e.target.value ? parseInt(e.target.value) : undefined)}
              className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
            >
              <option value="">Todas las categorías</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Inventory List */}
      <div className="max-w-md mx-auto px-4 pb-6">
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No se encontraron materiales</p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.item_id} className="bg-white rounded-lg shadow-sm border p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="font-medium text-gray-900">{item.name}</h3>
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                        {item.code}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center space-x-4">
                      <span className={`text-sm font-medium ${
                        item.stock > 10 ? 'text-green-600' :
                        item.stock > 0 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        Stock: {item.stock}
                      </span>
                      {item.last_movement_at && (
                        <span className="text-xs text-gray-500">
                          Último: {new Date(item.last_movement_at).toLocaleDateString('es-AR')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Summary */}
        {!loading && items.length > 0 && (
          <div className="mt-6 p-4 bg-white rounded-lg shadow-sm border">
            <h3 className="font-medium text-gray-900 mb-2">Resumen</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Total materiales:</span>
                <span className="ml-2 font-medium">{items.length}</span>
              </div>
              <div>
                <span className="text-gray-600">Con stock:</span>
                <span className="ml-2 font-medium">
                  {items.filter(item => item.stock > 0).length}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
