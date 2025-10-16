import * as XLSX from 'xlsx'
import { formatCurrency, formatDateTime } from '@/lib/utils'

export function exportMovementsToExcel(movements: any[], filename?: string) {
  const data = movements.map(movement => ({
    'Fecha': formatDateTime(movement.occurred_at),
    'Tipo': movement.type === 'entrada' ? 'Entrada' : 'Salida',
    'Material': movement.items?.name || 'N/A',
    'Código': movement.items?.code || 'N/A',
    'Categoría': movement.items?.categories?.name || 'N/A',
    'Cantidad': movement.quantity,
    'Unidad': movement.items?.units?.name || 'N/A',
    'Precio Unitario': movement.unit_price ? formatCurrency(movement.unit_price) : '',
    'Valor Total': movement.unit_price ? formatCurrency(movement.quantity * movement.unit_price) : '',
    'Proveedor': movement.suppliers?.name || '',
    'Proyecto': movement.projects?.name || '',
    'Lote/Serie': movement.serial_lot || '',
    'Responsable': movement.responsible || '',
    'Notas': movement.notes || ''
  }))

  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Movimientos')

  // Autoajustar columnas
  const colWidths = [
    { wch: 16 }, // Fecha
    { wch: 8 },  // Tipo
    { wch: 20 }, // Material
    { wch: 12 }, // Código
    { wch: 15 }, // Categoría
    { wch: 10 }, // Cantidad
    { wch: 8 },  // Unidad
    { wch: 15 }, // Precio Unitario
    { wch: 12 }, // Valor Total
    { wch: 20 }, // Proveedor
    { wch: 20 }, // Proyecto
    { wch: 15 }, // Lote/Serie
    { wch: 15 }, // Responsable
    { wch: 30 }  // Notas
  ]
  ws['!cols'] = colWidths

  const finalFilename = filename || `movimientos_${new Date().toISOString().split('T')[0]}.xlsx`
  XLSX.writeFile(wb, finalFilename)
}

export function exportInventoryToExcel(inventory: any[], filename?: string) {
  const data = inventory.map(item => ({
    'Código': item.code,
    'Nombre': item.name,
    'Categoría': item.items?.categories?.name || 'N/A',
    'Unidad': item.items?.units?.name || 'N/A',
    'Stock': item.stock,
    'Último Movimiento': item.last_movement_at ? formatDateTime(item.last_movement_at) : 'N/A'
  }))

  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Inventario')

  // Autoajustar columnas
  const colWidths = [
    { wch: 12 }, // Código
    { wch: 25 }, // Nombre
    { wch: 15 }, // Categoría
    { wch: 8 },  // Unidad
    { wch: 8 },  // Stock
    { wch: 18 }  // Último Movimiento
  ]
  ws['!cols'] = colWidths

  const finalFilename = filename || `inventario_${new Date().toISOString().split('T')[0]}.xlsx`
  XLSX.writeFile(wb, finalFilename)
}

export function exportReportToExcel(data: any[], columns: string[], filename: string) {
  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Reporte')

  // Autoajustar columnas basado en los nombres
  const colWidths = columns.map(col => ({ wch: Math.max(col.length, 12) }))
  ws['!cols'] = colWidths

  XLSX.writeFile(wb, filename)
}
