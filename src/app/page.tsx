'use client'

import { useEffect } from 'react'

export const dynamic = 'force-dynamic'
import { useRouter } from 'next/navigation'
import { useUser } from '@/lib/hooks'
import { isSupabaseConfigured } from '@/lib/supabase'
import Dashboard from '@/components/dashboard'

export default function HomePage() {
  const { user, loading } = useUser()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user && isSupabaseConfigured()) {
      router.push('/login')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  // Si Supabase no está configurado, mostrar mensaje de configuración
  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-sm border p-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            ⚙️ Configuración Requerida
          </h1>
          <p className="text-gray-600 mb-6">
            La aplicación necesita configuración de Supabase para funcionar correctamente.
          </p>
          <div className="space-y-4 text-left">
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Pasos para configurar:</h3>
              <ol className="list-decimal list-inside space-y-2 text-sm text-gray-600">
                <li>Crear cuenta en <a href="https://supabase.com" className="text-blue-600 underline" target="_blank" rel="noopener noreferrer">Supabase</a></li>
                <li>Crear un nuevo proyecto</li>
                <li>Copiar URL y API Key del proyecto</li>
                <li>Configurar variables en <code className="bg-gray-100 px-1 rounded">.env.local</code></li>
                <li>Ejecutar el schema SQL en Supabase</li>
              </ol>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
              <p className="text-sm text-yellow-800">
                <strong>Nota:</strong> Revisa el archivo <code className="bg-yellow-100 px-1 rounded">README.md</code> para instrucciones detalladas.
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return <Dashboard />
}
