'use client'

import Link from 'next/link'

export const dynamic = 'force-dynamic'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import MovementHistory from '@/components/movements/MovementHistory'

export default function HistorialPage() {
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
              <h1 className="text-lg font-semibold text-gray-900">Historial de Movimientos</h1>
              <p className="text-sm text-gray-600">Registro completo de entradas y salidas</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-md mx-auto px-4 py-6">
        <MovementHistory showFilters={true} limit={100} />
      </div>
    </div>
  )
}
