# 🏥 Opti - Sistema de Gestión para Ópticas

Sistema completo de gestión para ópticas que integra todas las áreas: administrativa, clínica y económica. Diseñado para ser accesible desde cualquier dispositivo con una interfaz moderna y funcional.

## 🌐 URLs de Acceso

- **URL de Prueba (Sandbox)**: https://3000-iptjfmsmy07ljx1vn8hiv-c81df28e.sandbox.novita.ai
- **URL Local**: http://localhost:3000
- **API Base**: `/api`

## 🔑 Credenciales por Defecto

- **Usuario**: `admin`
- **Contraseña**: `admin123`

> ⚠️ **IMPORTANTE**: Cambiar estas credenciales después del primer acceso.

## ✨ Características Principales

### 📋 Gestión de Pacientes
- Registro completo de datos demográficos
- Historial médico general y oftalmológico
- Control de antecedentes familiares
- Medicamentos y alergias
- Búsqueda avanzada por múltiples criterios
- Códigos únicos de identificación

### 👁️ Expediente Clínico Completo
- **Consultas médicas** con motivo y síntomas
- **Exámenes oftalmológicos detallados**:
  - Agudeza visual (lejana y cercana, con y sin corrección)
  - Refracción (esfera, cilindro, eje, adición)
  - Queratometría
  - Tonometría (presión intraocular)
  - Biomicroscopía
  - Oftalmoscopía
- **Diagnósticos** con códigos CIE-10
- **Prescripciones ópticas** completas
- **Contactología** (adaptación de lentes de contacto)
- Historial cronológico de consultas

### 📅 Agenda y Citas
- Sistema de agendamiento completo
- Tipos de citas configurables
- Control de duración por tipo
- Estados de citas (pendiente, confirmada, completada, etc.)
- Vista de citas por médico y fecha
- Recordatorios automáticos

### 📦 Inventario
- Control de productos (monturas, lentes, accesorios)
- Gestión de stock en tiempo real
- Alertas de stock mínimo
- Categorización de productos
- Códigos únicos y códigos de barras
- Precios de compra y venta
- Control de proveedores

### 💰 Facturación y Finanzas
- Generación de facturas automáticas
- Números de factura únicos por año
- Detalle de productos y servicios
- Control de descuentos e impuestos
- Estados de pago (pendiente, parcial, pagada)
- Cuentas por cobrar
- Cierre de caja
- Reportes financieros

### 📊 Dashboard y Reportes
- Estadísticas en tiempo real
- Total de pacientes
- Consultas del día
- Citas programadas
- Facturación mensual
- Gráficos y visualizaciones

### 🔐 Sistema de Usuarios y Roles
- **Administrador**: Acceso completo
- **Médico/Optometrista**: Consultas y exámenes
- **Recepcionista**: Agenda y pacientes
- **Vendedor**: Facturación e inventario
- Control de permisos por módulo
- Auditoría de acciones

## 🗄️ Estructura de Datos

### Módulos Principales

1. **Usuarios** - Gestión de usuarios del sistema con roles
2. **Pacientes** - Datos demográficos y de contacto
3. **Historia Clínica** - Antecedentes médicos generales y oftalmológicos
4. **Consultas** - Registro de consultas médicas
5. **Exámenes** - Exámenes oftalmológicos detallados
6. **Diagnósticos** - Diagnósticos con códigos CIE-10
7. **Tratamientos** - Planes de tratamiento y prescripciones
8. **Contactología** - Adaptación de lentes de contacto
9. **Agenda** - Citas y horarios
10. **Inventario** - Productos y proveedores
11. **Facturación** - Facturas, pagos y cuentas por cobrar

### Servicios de Almacenamiento

- **Cloudflare D1** (SQLite): Base de datos relacional global
- 28 tablas relacionadas
- Índices optimizados para búsquedas rápidas
- Integridad referencial completa

## 🎨 Diseño

### Paleta de Colores
- **Primary**: #06b6d4 (Cyan/Turquesa)
- **Secondary**: #0ea5e9 (Azul claro)
- **Accent**: #38bdf8 (Azul brillante)
- **Backgrounds**: Blanco y grises claros
- **UI Elements**: Plata y grises

### Características de Interfaz
- Diseño responsive (móvil, tablet, desktop)
- Iconografía con Font Awesome 6
- TailwindCSS para estilos
- Animaciones suaves
- Accesibilidad mejorada

## 🛠️ Tecnologías

### Backend
- **Hono** v4.10.1 - Framework web ultra-rápido
- **TypeScript** - Tipado estático
- **Cloudflare Workers** - Runtime edge

### Frontend
- **HTML5** + **JavaScript** (Vanilla)
- **TailwindCSS** - Framework CSS utility-first
- **Axios** - Cliente HTTP
- **Font Awesome** - Iconografía

### Base de Datos
- **Cloudflare D1** - SQLite global distribuida

### Desarrollo
- **Vite** - Build tool
- **Wrangler** - CLI de Cloudflare
- **PM2** - Process manager

## 📁 Estructura del Proyecto

```
webapp/
├── src/
│   └── index.tsx              # Aplicación Hono principal
├── public/
│   └── static/
│       ├── app.js             # Frontend JavaScript
│       └── styles.css         # Estilos personalizados
├── migrations/
│   ├── 0001_initial_schema.sql           # Esquema inicial
│   └── 0002_agenda_inventario_facturacion.sql  # Módulos adicionales
├── dist/                      # Build de producción
├── ecosystem.config.cjs       # Configuración PM2
├── wrangler.jsonc            # Configuración Cloudflare
├── package.json              # Dependencias
├── init-local-db.sql         # Script de inicialización DB
└── README.md                 # Este archivo
```

## 🚀 Instalación y Desarrollo

### Prerrequisitos
- Node.js 18+
- npm o pnpm

### Instalación

```bash
# Clonar repositorio
cd /home/user/webapp

# Instalar dependencias
npm install

# Inicializar base de datos local
npx wrangler d1 execute opti-production --local --file=./init-local-db.sql

# Compilar proyecto
npm run build

# Iniciar servidor de desarrollo (con PM2)
fuser -k 3000/tcp 2>/dev/null || true
pm2 start ecosystem.config.cjs

# Ver logs
pm2 logs opti --nostream

# Detener servidor
pm2 delete opti
```

### Scripts Disponibles

```bash
npm run dev              # Vite dev server
npm run dev:sandbox      # Wrangler dev server (sandbox)
npm run build            # Compilar para producción
npm run preview          # Preview build local
npm run deploy           # Deploy a Cloudflare Pages
npm run deploy:prod      # Deploy a producción
npm run clean-port       # Limpiar puerto 3000
npm run test             # Test con curl
npm run db:migrate:local # Aplicar migraciones locales
npm run db:seed          # Cargar datos iniciales
npm run db:reset         # Reset completo de DB
```

## 🧪 Pruebas

### Probar API

```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# Obtener pacientes (requiere token)
curl -X GET http://localhost:3000/api/pacientes \
  -H "Authorization: Bearer <TOKEN>"

# Crear paciente
curl -X POST http://localhost:3000/api/pacientes \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Juan",
    "apellido_paterno": "Pérez",
    "fecha_nacimiento": "1980-01-15",
    "genero": "M",
    "telefono_movil": "809-555-1234"
  }'
```

## 📊 Estado del Proyecto

### ✅ Características Implementadas

1. ✅ Sistema de autenticación con roles
2. ✅ Gestión completa de pacientes
3. ✅ Expediente clínico con exámenes oftalmológicos
4. ✅ Sistema de consultas médicas
5. ✅ Gestión de inventario
6. ✅ Facturación básica
7. ✅ Dashboard con estadísticas
8. ✅ API RESTful completa
9. ✅ Frontend SPA responsive
10. ✅ Base de datos D1 con 28 tablas

### 🚧 Características Pendientes

1. 🔄 Módulo de reportes avanzados
2. 🔄 Exportación a PDF/Excel
3. 🔄 Sistema de recordatorios por email/SMS
4. 🔄 Gráficos de evolución de pacientes
5. 🔄 Backup automático de base de datos
6. 🔄 Portal del paciente
7. 🔄 Integración con laboratorios externos
8. 🔄 Firma digital de documentos
9. 🔄 Múltiples sucursales
10. 🔄 App móvil nativa

### 🎯 Próximos Pasos Recomendados

1. **Mejorar seguridad**: Implementar bcrypt para passwords (actualmente usa hash simple)
2. **JWT real**: Reemplazar token base64 con JWT firmado
3. **Validación de datos**: Añadir validación robusta en frontend y backend
4. **Reportes PDF**: Implementar generación de recetas e informes
5. **Notificaciones**: Sistema de recordatorios de citas
6. **Búsqueda avanzada**: Filtros por fecha, tipo de consulta, etc.
7. **Imágenes**: Upload de fotos de pacientes y resultados
8. **Gráficos**: Visualización de evolución de pacientes
9. **Optimización**: Paginación en listados grandes
10. **Tests**: Implementar tests unitarios y de integración

## 🔒 Seguridad

### Implementado
- Autenticación con tokens
- Control de acceso por roles
- Validación de sesiones
- CORS configurado
- SQL prepared statements (prevención SQL injection)

### Recomendaciones para Producción
- Usar HTTPS siempre
- Implementar bcrypt para passwords
- JWT con expiración y refresh tokens
- Rate limiting en API
- Sanitización de inputs
- Encriptación de datos sensibles
- Backups automáticos regulares
- Monitoreo de accesos

## 📱 Responsive Design

La aplicación es completamente responsive y funciona en:
- 📱 **Móviles** (320px+)
- 📱 **Tablets** (768px+)
- 💻 **Desktop** (1024px+)
- 🖥️ **Large screens** (1920px+)

## 🌍 Deployment a Producción

### Cloudflare Pages

```bash
# 1. Crear base de datos D1 en producción
npx wrangler d1 create opti-production

# 2. Actualizar database_id en wrangler.jsonc

# 3. Aplicar migraciones a producción
npx wrangler d1 execute opti-production --file=./init-local-db.sql

# 4. Deploy
npm run deploy:prod
```

### Variables de Entorno

Para producción, configurar:
- `CLOUDFLARE_API_TOKEN` - Token de API de Cloudflare
- Database ID en `wrangler.jsonc`

## 🤝 Contribución

Este es un proyecto de sistema médico profesional. Para contribuir:

1. Seguir estándares de privacidad médica (HIPAA, GDPR)
2. Mantener la estructura de datos actual
3. Documentar cambios en el código
4. Probar exhaustivamente antes de commit

## 📄 Licencia

Sistema propietario desarrollado para gestión de ópticas.

## 📞 Soporte

Para soporte o consultas sobre el sistema, contactar al administrador.

---

**Última actualización**: 2025-10-18  
**Versión**: 1.0.0  
**Estado**: ✅ Funcional - En desarrollo activo
