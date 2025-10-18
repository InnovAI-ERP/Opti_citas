#!/bin/bash

# Script para inicializar la base de datos local de Opti

echo "🏥 Inicializando base de datos Opti..."
echo ""

# Limpiar base de datos anterior si existe
echo "🧹 Limpiando base de datos anterior..."
rm -rf .wrangler/state/v3/d1

# Aplicar migraciones
echo "📋 Aplicando migraciones..."
npm run db:migrate:local

# Cargar datos iniciales
echo "🌱 Cargando datos iniciales..."
npm run db:seed

echo ""
echo "✅ ¡Base de datos inicializada correctamente!"
echo ""
echo "Credenciales por defecto:"
echo "  Usuario: admin"
echo "  Contraseña: admin123"
echo ""
