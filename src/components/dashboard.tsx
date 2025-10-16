'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useUser } from '@/lib/hooks'
import { Button } from '@/components/ui/button'
import {
  PlusCircle,
  MinusCircle,
  Package,
  BarChart3,
  Settings,
  LogOut,
  User,
  History
} from 'lucide-react'
import { supabase } from '@/lib/supabase'

const menuItems = [
  {
    title: 'Registrar Entrada',
    description: 'Agregar materiales al inventario',
    icon: PlusCircle,
    href: '/entradas',
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    roles: ['admin', 'operario']
  },
  {
    title: 'Registrar Salida',
    description: 'Retirar materiales del inventario',
    icon: MinusCircle,
    href: '/salidas',
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    roles: ['admin', 'operario']
  },
  {
    title: 'Ver Inventario',
    description: 'Consultar stock actual',
    icon: Package,
    href: '/inventario',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    roles: ['admin', 'operario', 'lectura']
  },
  {
    title: 'Reportes',
    description: 'Gráficos y análisis',
    icon: BarChart3,
    href: '/reportes',
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    roles: ['admin', 'operario', 'lectura']
  },
  {
    title: 'Historial',
    description: 'Registro de movimientos',
    icon: History,
    href: '/historial',
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-50',
    roles: ['admin', 'operario', 'lectura']
  },
  {
    title: 'Administración',
    description: 'Gestionar datos maestros',
    icon: Settings,
    href: '/admin',
    color: 'text-gray-600',
    bgColor: 'bg-gray-50',
    roles: ['admin']
  }
]

export default function Dashboard() {
  const { user } = useUser()
  const [loggingOut, setLoggingOut] = useState(false)

  const handleLogout = async () => {
    setLoggingOut(true)
    await supabase.auth.signOut()
    setLoggingOut(false)
  }

  const filteredMenuItems = menuItems.filter(item =>
    user?.role && item.roles.includes(user.role)
  )

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-md mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">Astillero</h1>
              <p className="text-sm text-gray-600">Sistema de Inventario</p>
            </div>
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1">
                <User className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-600">{user?.name}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-md mx-auto px-4 py-6">
        <div className="space-y-4">
          {filteredMenuItems.map((item) => {
            const Icon = item.icon
            return (
              <Link key={item.href} href={item.href}>
                <div className="bg-white rounded-lg shadow-sm border p-4 hover:shadow-md transition-shadow cursor-pointer">
                  <div className="flex items-center space-x-4">
                    <div className={`p-3 rounded-lg ${item.bgColor}`}>
                      <Icon className={`h-6 w-6 ${item.color}`} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-gray-900">
                        {item.title}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Sistema de gestión de inventario para astillero</p>
          <p className="mt-1">Versión 1.0</p>
        </div>
      </div>
    </div>
  )
}
