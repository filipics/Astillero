/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['localhost'],
  },
  // Deshabilitar static generation para todas las páginas que usan Supabase
  experimental: {
    serverComponentsExternalPackages: ['@supabase/supabase-js'],
  },
  // Forzar runtime de Node.js
  output: undefined,
}

module.exports = nextConfig
