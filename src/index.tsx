import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'

type Bindings = {
  DB: D1Database
}

const app = new Hono<{ Bindings: Bindings }>()

// CORS para API
app.use('/api/*', cors())

// Servir archivos estáticos
app.use('/static/*', serveStatic({ root: './' }))

// ========================================
// UTILIDADES Y HELPERS
// ========================================

// Generar hash de contraseña simple (para demo - en producción usar bcrypt)
function hashPassword(password: string): string {
  return 'hashed_' + password // En producción usar bcrypt o similar
}

function verifyPassword(password: string, hash: string): boolean {
  return hash === 'hashed_' + password // En producción usar bcrypt
}

// Generar token simple (en producción usar JWT)
function generateToken(userId: number, username: string): string {
  return btoa(JSON.stringify({ userId, username, timestamp: Date.now() }))
}

function verifyToken(token: string): any {
  try {
    const decoded = JSON.parse(atob(token))
    // Verificar que el token no tenga más de 24 horas
    if (Date.now() - decoded.timestamp > 24 * 60 * 60 * 1000) {
      return null
    }
    return decoded
  } catch {
    return null
  }
}

// Middleware de autenticación
async function authMiddleware(c: any, next: any) {
  const authHeader = c.req.header('Authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'No autorizado' }, 401)
  }
  
  const token = authHeader.substring(7)
  const decoded = verifyToken(token)
  
  if (!decoded) {
    return c.json({ error: 'Token inválido o expirado' }, 401)
  }
  
  c.set('user', decoded)
  await next()
}

// ========================================
// RUTAS DE AUTENTICACIÓN
// ========================================

app.post('/api/auth/login', async (c) => {
  try {
    const { username, password } = await c.req.json()
    const { DB } = c.env
    
    const user = await DB.prepare(
      'SELECT * FROM usuarios WHERE username = ? AND activo = 1'
    ).bind(username).first()
    
    if (!user || !verifyPassword(password, user.password_hash as string)) {
      return c.json({ error: 'Usuario o contraseña incorrectos' }, 401)
    }
    
    // Actualizar último acceso
    await DB.prepare(
      'UPDATE usuarios SET ultimo_acceso = CURRENT_TIMESTAMP WHERE id = ?'
    ).bind(user.id).run()
    
    const token = generateToken(user.id as number, user.username as string)
    
    return c.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        nombre_completo: user.nombre_completo,
        email: user.email,
        rol: user.rol,
        foto_url: user.foto_url
      }
    })
  } catch (error: any) {
    return c.json({ error: error.message }, 500)
  }
})

app.get('/api/auth/me', authMiddleware, async (c) => {
  try {
    const userToken = c.get('user')
    const { DB } = c.env
    
    const user = await DB.prepare(
      'SELECT id, username, nombre_completo, email, rol, foto_url FROM usuarios WHERE id = ? AND activo = 1'
    ).bind(userToken.userId).first()
    
    if (!user) {
      return c.json({ error: 'Usuario no encontrado' }, 404)
    }
    
    return c.json({ user })
  } catch (error: any) {
    return c.json({ error: error.message }, 500)
  }
})

// ========================================
// RUTAS DE PACIENTES
// ========================================

app.get('/api/pacientes', authMiddleware, async (c) => {
  try {
    const { DB } = c.env
    const search = c.req.query('search') || ''
    const page = parseInt(c.req.query('page') || '1')
    const limit = parseInt(c.req.query('limit') || '20')
    const offset = (page - 1) * limit
    
    let query = `
      SELECT p.*, 
             (SELECT COUNT(*) FROM consultas WHERE paciente_id = p.id) as total_consultas,
             (SELECT MAX(fecha_consulta) FROM consultas WHERE paciente_id = p.id) as ultima_consulta
      FROM pacientes p
      WHERE p.activo = 1
    `
    
    if (search) {
      query += ` AND (p.nombre LIKE ? OR p.apellido_paterno LIKE ? OR p.identificacion LIKE ? OR p.codigo_paciente LIKE ?)`
    }
    
    query += ` ORDER BY p.fecha_registro DESC LIMIT ? OFFSET ?`
    
    const searchPattern = `%${search}%`
    const params = search 
      ? [searchPattern, searchPattern, searchPattern, searchPattern, limit, offset]
      : [limit, offset]
    
    const result = await DB.prepare(query).bind(...params).all()
    
    // Contar total
    let countQuery = 'SELECT COUNT(*) as total FROM pacientes WHERE activo = 1'
    if (search) {
      countQuery += ` AND (nombre LIKE ? OR apellido_paterno LIKE ? OR identificacion LIKE ? OR codigo_paciente LIKE ?)`
    }
    
    const countParams = search ? [searchPattern, searchPattern, searchPattern, searchPattern] : []
    const countResult = await DB.prepare(countQuery).bind(...countParams).first()
    
    return c.json({
      pacientes: result.results,
      total: countResult?.total || 0,
      page,
      limit,
      totalPages: Math.ceil((countResult?.total as number || 0) / limit)
    })
  } catch (error: any) {
    return c.json({ error: error.message }, 500)
  }
})

app.get('/api/pacientes/:id', authMiddleware, async (c) => {
  try {
    const { DB } = c.env
    const id = c.req.param('id')
    
    const paciente = await DB.prepare('SELECT * FROM pacientes WHERE id = ?').bind(id).first()
    
    if (!paciente) {
      return c.json({ error: 'Paciente no encontrado' }, 404)
    }
    
    return c.json({ paciente })
  } catch (error: any) {
    return c.json({ error: error.message }, 500)
  }
})

app.post('/api/pacientes', authMiddleware, async (c) => {
  try {
    const { DB } = c.env
    const userToken = c.get('user')
    const data = await c.req.json()
    
    // Generar código único de paciente
    const codigoResult = await DB.prepare('SELECT COUNT(*) as total FROM pacientes').first()
    const codigo = `PAC-${String((codigoResult?.total as number || 0) + 1).padStart(6, '0')}`
    
    const result = await DB.prepare(`
      INSERT INTO pacientes (
        codigo_paciente, nombre, apellido_paterno, apellido_materno, fecha_nacimiento,
        genero, identificacion, tipo_identificacion, telefono_movil, telefono_casa,
        telefono_trabajo, email, direccion, ciudad, estado, codigo_postal, pais,
        ocupacion, contacto_emergencia_nombre, contacto_emergencia_telefono,
        contacto_emergencia_relacion, notas_generales, usuario_registro_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      codigo,
      data.nombre,
      data.apellido_paterno,
      data.apellido_materno || null,
      data.fecha_nacimiento,
      data.genero,
      data.identificacion || null,
      data.tipo_identificacion || null,
      data.telefono_movil,
      data.telefono_casa || null,
      data.telefono_trabajo || null,
      data.email || null,
      data.direccion || null,
      data.ciudad || null,
      data.estado || null,
      data.codigo_postal || null,
      data.pais || 'República Dominicana',
      data.ocupacion || null,
      data.contacto_emergencia_nombre || null,
      data.contacto_emergencia_telefono || null,
      data.contacto_emergencia_relacion || null,
      data.notas_generales || null,
      userToken.userId
    ).run()
    
    return c.json({ 
      success: true, 
      id: result.meta.last_row_id,
      codigo: codigo
    }, 201)
  } catch (error: any) {
    return c.json({ error: error.message }, 500)
  }
})

app.put('/api/pacientes/:id', authMiddleware, async (c) => {
  try {
    const { DB } = c.env
    const id = c.req.param('id')
    const data = await c.req.json()
    
    await DB.prepare(`
      UPDATE pacientes SET
        nombre = ?, apellido_paterno = ?, apellido_materno = ?, fecha_nacimiento = ?,
        genero = ?, identificacion = ?, tipo_identificacion = ?, telefono_movil = ?,
        telefono_casa = ?, telefono_trabajo = ?, email = ?, direccion = ?,
        ciudad = ?, estado = ?, codigo_postal = ?, pais = ?, ocupacion = ?,
        contacto_emergencia_nombre = ?, contacto_emergencia_telefono = ?,
        contacto_emergencia_relacion = ?, notas_generales = ?,
        fecha_modificacion = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(
      data.nombre,
      data.apellido_paterno,
      data.apellido_materno || null,
      data.fecha_nacimiento,
      data.genero,
      data.identificacion || null,
      data.tipo_identificacion || null,
      data.telefono_movil,
      data.telefono_casa || null,
      data.telefono_trabajo || null,
      data.email || null,
      data.direccion || null,
      data.ciudad || null,
      data.estado || null,
      data.codigo_postal || null,
      data.pais || 'República Dominicana',
      data.ocupacion || null,
      data.contacto_emergencia_nombre || null,
      data.contacto_emergencia_telefono || null,
      data.contacto_emergencia_relacion || null,
      data.notas_generales || null,
      id
    ).run()
    
    return c.json({ success: true })
  } catch (error: any) {
    return c.json({ error: error.message }, 500)
  }
})

// ========================================
// RUTAS DE CONSULTAS
// ========================================

app.get('/api/pacientes/:pacienteId/consultas', authMiddleware, async (c) => {
  try {
    const { DB } = c.env
    const pacienteId = c.req.param('pacienteId')
    
    const consultas = await DB.prepare(`
      SELECT c.*, u.nombre_completo as medico_nombre
      FROM consultas c
      LEFT JOIN usuarios u ON c.medico_id = u.id
      WHERE c.paciente_id = ?
      ORDER BY c.fecha_consulta DESC
    `).bind(pacienteId).all()
    
    return c.json({ consultas: consultas.results })
  } catch (error: any) {
    return c.json({ error: error.message }, 500)
  }
})

app.post('/api/consultas', authMiddleware, async (c) => {
  try {
    const { DB } = c.env
    const userToken = c.get('user')
    const data = await c.req.json()
    
    const result = await DB.prepare(`
      INSERT INTO consultas (
        paciente_id, medico_id, tipo_consulta, motivo_consulta,
        motivo_secundario, sintomas_actuales, duracion_sintomas,
        intensidad_sintomas, referido_por, notas, estado
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      data.paciente_id,
      userToken.userId,
      data.tipo_consulta || 'seguimiento',
      data.motivo_consulta,
      data.motivo_secundario || null,
      data.sintomas_actuales || null,
      data.duracion_sintomas || null,
      data.intensidad_sintomas || null,
      data.referido_por || null,
      data.notas || null,
      data.estado || 'completada'
    ).run()
    
    return c.json({ 
      success: true, 
      id: result.meta.last_row_id 
    }, 201)
  } catch (error: any) {
    return c.json({ error: error.message }, 500)
  }
})

// ========================================
// RUTAS DE EXÁMENES OFTALMOLÓGICOS
// ========================================

app.post('/api/examenes', authMiddleware, async (c) => {
  try {
    const { DB } = c.env
    const userToken = c.get('user')
    const data = await c.req.json()
    
    const result = await DB.prepare(`
      INSERT INTO examenes_oftalmologicos (
        consulta_id, paciente_id, av_od_lejana_sc, av_od_lejana_cc, av_od_cercana_sc, av_od_cercana_cc,
        av_oi_lejana_sc, av_oi_lejana_cc, av_oi_cercana_sc, av_oi_cercana_cc,
        ref_od_esfera, ref_od_cilindro, ref_od_eje, ref_od_adicion, ref_od_dp,
        ref_oi_esfera, ref_oi_cilindro, ref_oi_eje, ref_oi_adicion, ref_oi_dp,
        tipo_refraccion, pio_od, pio_oi, pio_metodo, notas, realizado_por_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      data.consulta_id,
      data.paciente_id,
      data.av_od_lejana_sc || null,
      data.av_od_lejana_cc || null,
      data.av_od_cercana_sc || null,
      data.av_od_cercana_cc || null,
      data.av_oi_lejana_sc || null,
      data.av_oi_lejana_cc || null,
      data.av_oi_cercana_sc || null,
      data.av_oi_cercana_cc || null,
      data.ref_od_esfera || null,
      data.ref_od_cilindro || null,
      data.ref_od_eje || null,
      data.ref_od_adicion || null,
      data.ref_od_dp || null,
      data.ref_oi_esfera || null,
      data.ref_oi_cilindro || null,
      data.ref_oi_eje || null,
      data.ref_oi_adicion || null,
      data.ref_oi_dp || null,
      data.tipo_refraccion || 'subjetiva',
      data.pio_od || null,
      data.pio_oi || null,
      data.pio_metodo || null,
      data.notas || null,
      userToken.userId
    ).run()
    
    return c.json({ 
      success: true, 
      id: result.meta.last_row_id 
    }, 201)
  } catch (error: any) {
    return c.json({ error: error.message }, 500)
  }
})

app.get('/api/consultas/:consultaId/examenes', authMiddleware, async (c) => {
  try {
    const { DB } = c.env
    const consultaId = c.req.param('consultaId')
    
    const examenes = await DB.prepare(`
      SELECT e.*, u.nombre_completo as realizado_por_nombre
      FROM examenes_oftalmologicos e
      LEFT JOIN usuarios u ON e.realizado_por_id = u.id
      WHERE e.consulta_id = ?
      ORDER BY e.fecha_examen DESC
    `).bind(consultaId).all()
    
    return c.json({ examenes: examenes.results })
  } catch (error: any) {
    return c.json({ error: error.message }, 500)
  }
})

// ========================================
// RUTAS DE PRODUCTOS E INVENTARIO
// ========================================

app.get('/api/productos', authMiddleware, async (c) => {
  try {
    const { DB } = c.env
    const search = c.req.query('search') || ''
    const categoria = c.req.query('categoria') || ''
    const tipo = c.req.query('tipo') || ''
    
    let query = `
      SELECT p.*, c.nombre as categoria_nombre
      FROM productos p
      LEFT JOIN categorias_productos c ON p.categoria_id = c.id
      WHERE p.activo = 1
    `
    
    const params: any[] = []
    
    if (search) {
      query += ` AND (p.nombre LIKE ? OR p.codigo LIKE ? OR p.marca LIKE ?)`
      const searchPattern = `%${search}%`
      params.push(searchPattern, searchPattern, searchPattern)
    }
    
    if (categoria) {
      query += ` AND p.categoria_id = ?`
      params.push(categoria)
    }
    
    if (tipo) {
      query += ` AND p.tipo_producto = ?`
      params.push(tipo)
    }
    
    query += ` ORDER BY p.nombre`
    
    const result = await DB.prepare(query).bind(...params).all()
    
    return c.json({ productos: result.results })
  } catch (error: any) {
    return c.json({ error: error.message }, 500)
  }
})

app.post('/api/productos', authMiddleware, async (c) => {
  try {
    const { DB } = c.env
    const data = await c.req.json()
    
    // Generar código único
    const codigoResult = await DB.prepare('SELECT COUNT(*) as total FROM productos').first()
    const codigo = data.codigo || `PROD-${String((codigoResult?.total as number || 0) + 1).padStart(6, '0')}`
    
    const result = await DB.prepare(`
      INSERT INTO productos (
        codigo, nombre, descripcion, categoria_id, tipo_producto, marca, modelo,
        color, material, genero, stock_actual, stock_minimo, precio_compra,
        precio_venta, proveedor_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      codigo,
      data.nombre,
      data.descripcion || null,
      data.categoria_id || null,
      data.tipo_producto,
      data.marca || null,
      data.modelo || null,
      data.color || null,
      data.material || null,
      data.genero || null,
      data.stock_actual || 0,
      data.stock_minimo || 0,
      data.precio_compra || null,
      data.precio_venta,
      data.proveedor_id || null
    ).run()
    
    return c.json({ 
      success: true, 
      id: result.meta.last_row_id,
      codigo 
    }, 201)
  } catch (error: any) {
    return c.json({ error: error.message }, 500)
  }
})

// ========================================
// RUTAS DE CITAS Y AGENDA
// ========================================

app.get('/api/citas', authMiddleware, async (c) => {
  try {
    const { DB } = c.env
    const fecha = c.req.query('fecha')
    const medicoId = c.req.query('medico_id')
    
    let query = `
      SELECT c.*, 
             p.nombre || ' ' || p.apellido_paterno as paciente_nombre,
             u.nombre_completo as medico_nombre,
             tc.nombre as tipo_cita_nombre,
             tc.color_hex as tipo_cita_color
      FROM citas c
      LEFT JOIN pacientes p ON c.paciente_id = p.id
      LEFT JOIN usuarios u ON c.medico_id = u.id
      LEFT JOIN tipos_citas tc ON c.tipo_cita_id = tc.id
      WHERE 1=1
    `
    
    const params: any[] = []
    
    if (fecha) {
      query += ` AND DATE(c.fecha_cita) = ?`
      params.push(fecha)
    }
    
    if (medicoId) {
      query += ` AND c.medico_id = ?`
      params.push(medicoId)
    }
    
    query += ` ORDER BY c.fecha_cita`
    
    const result = await DB.prepare(query).bind(...params).all()
    
    return c.json({ citas: result.results })
  } catch (error: any) {
    return c.json({ error: error.message }, 500)
  }
})

app.post('/api/citas', authMiddleware, async (c) => {
  try {
    const { DB } = c.env
    const userToken = c.get('user')
    const data = await c.req.json()
    
    const result = await DB.prepare(`
      INSERT INTO citas (
        paciente_id, medico_id, tipo_cita_id, fecha_cita, duracion_minutos,
        consultorio, estado, motivo, notas, creado_por_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      data.paciente_id,
      data.medico_id,
      data.tipo_cita_id || null,
      data.fecha_cita,
      data.duracion_minutos || 30,
      data.consultorio || null,
      data.estado || 'confirmada',
      data.motivo || null,
      data.notas || null,
      userToken.userId
    ).run()
    
    return c.json({ 
      success: true, 
      id: result.meta.last_row_id 
    }, 201)
  } catch (error: any) {
    return c.json({ error: error.message }, 500)
  }
})

app.put('/api/citas/:id', authMiddleware, async (c) => {
  try {
    const { DB } = c.env
    const id = c.req.param('id')
    const data = await c.req.json()
    
    await DB.prepare(`
      UPDATE citas SET
        estado = ?,
        notas = ?,
        fecha_modificacion = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(
      data.estado,
      data.notas || null,
      id
    ).run()
    
    return c.json({ success: true })
  } catch (error: any) {
    return c.json({ error: error.message }, 500)
  }
})

// ========================================
// RUTAS DE FACTURACIÓN
// ========================================

app.get('/api/facturas', authMiddleware, async (c) => {
  try {
    const { DB } = c.env
    const pacienteId = c.req.query('paciente_id')
    
    let query = `
      SELECT f.*, 
             p.nombre || ' ' || p.apellido_paterno as paciente_nombre,
             u.nombre_completo as vendedor_nombre
      FROM facturas f
      LEFT JOIN pacientes p ON f.paciente_id = p.id
      LEFT JOIN usuarios u ON f.vendedor_id = u.id
      WHERE 1=1
    `
    
    const params: any[] = []
    
    if (pacienteId) {
      query += ` AND f.paciente_id = ?`
      params.push(pacienteId)
    }
    
    query += ` ORDER BY f.fecha_factura DESC LIMIT 100`
    
    const result = await DB.prepare(query).bind(...params).all()
    
    return c.json({ facturas: result.results })
  } catch (error: any) {
    return c.json({ error: error.message }, 500)
  }
})

app.post('/api/facturas', authMiddleware, async (c) => {
  try {
    const { DB } = c.env
    const userToken = c.get('user')
    const data = await c.req.json()
    
    // Generar número de factura
    const facturaResult = await DB.prepare('SELECT COUNT(*) as total FROM facturas').first()
    const numeroFactura = `FAC-${new Date().getFullYear()}-${String((facturaResult?.total as number || 0) + 1).padStart(6, '0')}`
    
    const subtotal = data.subtotal || 0
    const descuento = data.descuento || 0
    const impuestos = data.impuestos || 0
    const total = subtotal - descuento + impuestos
    
    const result = await DB.prepare(`
      INSERT INTO facturas (
        numero_factura, paciente_id, tipo_factura, subtotal, descuento,
        impuestos, total, saldo_pendiente, estado_pago, consulta_id,
        notas, vendedor_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      numeroFactura,
      data.paciente_id,
      data.tipo_factura || 'venta',
      subtotal,
      descuento,
      impuestos,
      total,
      total,
      'pendiente',
      data.consulta_id || null,
      data.notas || null,
      userToken.userId
    ).run()
    
    // Insertar detalles de factura
    if (data.detalles && Array.isArray(data.detalles)) {
      for (const detalle of data.detalles) {
        await DB.prepare(`
          INSERT INTO facturas_detalle (
            factura_id, tipo_item, producto_id, descripcion, cantidad,
            precio_unitario, descuento, subtotal, impuestos, total
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(
          result.meta.last_row_id,
          detalle.tipo_item || 'producto',
          detalle.producto_id || null,
          detalle.descripcion,
          detalle.cantidad,
          detalle.precio_unitario,
          detalle.descuento || 0,
          detalle.subtotal,
          detalle.impuestos || 0,
          detalle.total
        ).run()
        
        // Actualizar inventario si es producto
        if (detalle.producto_id) {
          await DB.prepare(`
            UPDATE productos SET stock_actual = stock_actual - ? WHERE id = ?
          `).bind(detalle.cantidad, detalle.producto_id).run()
        }
      }
    }
    
    return c.json({ 
      success: true, 
      id: result.meta.last_row_id,
      numero_factura: numeroFactura
    }, 201)
  } catch (error: any) {
    return c.json({ error: error.message }, 500)
  }
})

// ========================================
// RUTAS DE DASHBOARD Y ESTADÍSTICAS
// ========================================

app.get('/api/dashboard/stats', authMiddleware, async (c) => {
  try {
    const { DB } = c.env
    
    // Estadísticas generales
    const totalPacientes = await DB.prepare('SELECT COUNT(*) as total FROM pacientes WHERE activo = 1').first()
    const totalConsultas = await DB.prepare('SELECT COUNT(*) as total FROM consultas WHERE DATE(fecha_consulta) = DATE("now")').first()
    const totalCitas = await DB.prepare('SELECT COUNT(*) as total FROM citas WHERE DATE(fecha_cita) = DATE("now") AND estado != "cancelada"').first()
    const totalFacturas = await DB.prepare('SELECT SUM(total) as total FROM facturas WHERE DATE(fecha_factura) >= DATE("now", "-30 days")').first()
    
    return c.json({
      total_pacientes: totalPacientes?.total || 0,
      consultas_hoy: totalConsultas?.total || 0,
      citas_hoy: totalCitas?.total || 0,
      facturacion_mes: totalFacturas?.total || 0
    })
  } catch (error: any) {
    return c.json({ error: error.message }, 500)
  }
})

// ========================================
// RUTA PRINCIPAL - SPA
// ========================================

app.get('/', (c) => {
  return c.html(`
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Opti - Sistema de Gestión para Ópticas</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        primary: '#06b6d4',
                        secondary: '#0ea5e9',
                        accent: '#38bdf8',
                        dark: '#0c4a6e',
                        light: '#f0f9ff'
                    }
                }
            }
        }
    </script>
    <style>
        body {
            font-family: 'Inter', system-ui, -apple-system, sans-serif;
        }
        .gradient-bg {
            background: linear-gradient(135deg, #06b6d4 0%, #0ea5e9 100%);
        }
        .card-hover {
            transition: all 0.3s ease;
        }
        .card-hover:hover {
            transform: translateY(-5px);
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
        }
    </style>
</head>
<body class="bg-gray-50">
    <div id="app"></div>
    
    <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
    <script src="/static/app.js"></script>
</body>
</html>
  `)
})

export default app
