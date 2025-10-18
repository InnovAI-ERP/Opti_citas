-- =====================================================
-- OPTI - Sistema de Gestión para Ópticas
-- Migración 2: Agenda, Inventario y Facturación
-- =====================================================

-- ========================================
-- MÓDULO DE AGENDA Y CITAS
-- ========================================

-- Tabla de configuración de horarios
CREATE TABLE IF NOT EXISTS horarios_trabajo (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL,
  dia_semana INTEGER NOT NULL CHECK(dia_semana BETWEEN 0 AND 6),
  hora_inicio TEXT NOT NULL,
  hora_fin TEXT NOT NULL,
  consultorio TEXT,
  activo INTEGER DEFAULT 1,
  
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- Tabla de tipos de citas
CREATE TABLE IF NOT EXISTS tipos_citas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  duracion_minutos INTEGER NOT NULL DEFAULT 30,
  color_hex TEXT DEFAULT '#3B82F6',
  requiere_pago_adelantado INTEGER DEFAULT 0,
  precio_sugerido REAL,
  descripcion TEXT,
  activo INTEGER DEFAULT 1
);

-- Tabla de citas
CREATE TABLE IF NOT EXISTS citas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  paciente_id INTEGER NOT NULL,
  medico_id INTEGER NOT NULL,
  tipo_cita_id INTEGER,
  fecha_cita DATETIME NOT NULL,
  duracion_minutos INTEGER DEFAULT 30,
  consultorio TEXT,
  estado TEXT DEFAULT 'confirmada' CHECK(estado IN ('pendiente', 'confirmada', 'en_curso', 'completada', 'cancelada', 'no_asistio')),
  motivo TEXT,
  notas TEXT,
  recordatorio_enviado INTEGER DEFAULT 0,
  fecha_recordatorio DATETIME,
  creado_por_id INTEGER,
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (medico_id) REFERENCES usuarios(id),
  FOREIGN KEY (tipo_cita_id) REFERENCES tipos_citas(id),
  FOREIGN KEY (creado_por_id) REFERENCES usuarios(id)
);

-- Tabla de ausencias/bloqueos
CREATE TABLE IF NOT EXISTS ausencias (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL,
  fecha_inicio DATETIME NOT NULL,
  fecha_fin DATETIME NOT NULL,
  motivo TEXT,
  todo_el_dia INTEGER DEFAULT 0,
  tipo TEXT CHECK(tipo IN ('vacaciones', 'enfermedad', 'personal', 'conferencia', 'otro')),
  
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- Tabla de lista de espera
CREATE TABLE IF NOT EXISTS lista_espera (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  paciente_id INTEGER NOT NULL,
  medico_id INTEGER,
  tipo_cita_id INTEGER,
  fecha_preferida DATE,
  hora_preferida TEXT,
  prioridad TEXT DEFAULT 'normal' CHECK(prioridad IN ('baja', 'normal', 'alta', 'urgente')),
  notas TEXT,
  estado TEXT DEFAULT 'activa' CHECK(estado IN ('activa', 'agendada', 'cancelada')),
  fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (medico_id) REFERENCES usuarios(id),
  FOREIGN KEY (tipo_cita_id) REFERENCES tipos_citas(id)
);

-- ========================================
-- MÓDULO DE INVENTARIO
-- ========================================

-- Tabla de categorías de productos
CREATE TABLE IF NOT EXISTS categorias_productos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  descripcion TEXT,
  categoria_padre_id INTEGER,
  activo INTEGER DEFAULT 1,
  
  FOREIGN KEY (categoria_padre_id) REFERENCES categorias_productos(id)
);

-- Tabla de proveedores
CREATE TABLE IF NOT EXISTS proveedores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  razon_social TEXT,
  rif_nit TEXT,
  telefono TEXT,
  email TEXT,
  direccion TEXT,
  contacto_nombre TEXT,
  contacto_telefono TEXT,
  dias_credito INTEGER DEFAULT 0,
  notas TEXT,
  activo INTEGER DEFAULT 1,
  fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de productos
CREATE TABLE IF NOT EXISTS productos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo TEXT UNIQUE NOT NULL,
  codigo_barras TEXT,
  nombre TEXT NOT NULL,
  descripcion TEXT,
  categoria_id INTEGER,
  tipo_producto TEXT CHECK(tipo_producto IN ('montura', 'lente_oftalmico', 'lente_contacto', 'accesorio', 'medicamento', 'otro')),
  
  -- Detalles específicos
  marca TEXT,
  modelo TEXT,
  color TEXT,
  material TEXT,
  genero TEXT CHECK(genero IN ('unisex', 'hombre', 'mujer', 'nino')),
  
  -- Para lentes
  tipo_lente TEXT,
  material_lente TEXT,
  tratamientos TEXT,
  indice_refraccion TEXT,
  
  -- Control de inventario
  stock_actual INTEGER DEFAULT 0,
  stock_minimo INTEGER DEFAULT 0,
  stock_maximo INTEGER,
  ubicacion TEXT,
  
  -- Precios
  precio_compra REAL,
  precio_venta REAL NOT NULL,
  precio_mayorista REAL,
  margen_ganancia REAL,
  iva_incluido INTEGER DEFAULT 1,
  
  -- Proveedor principal
  proveedor_id INTEGER,
  
  activo INTEGER DEFAULT 1,
  fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (categoria_id) REFERENCES categorias_productos(id),
  FOREIGN KEY (proveedor_id) REFERENCES proveedores(id)
);

-- Tabla de movimientos de inventario
CREATE TABLE IF NOT EXISTS movimientos_inventario (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  producto_id INTEGER NOT NULL,
  tipo_movimiento TEXT CHECK(tipo_movimiento IN ('entrada', 'salida', 'ajuste', 'devolucion', 'perdida')),
  cantidad INTEGER NOT NULL,
  stock_anterior INTEGER NOT NULL,
  stock_posterior INTEGER NOT NULL,
  motivo TEXT,
  costo_unitario REAL,
  referencia TEXT,
  factura_id INTEGER,
  orden_compra_id INTEGER,
  usuario_id INTEGER NOT NULL,
  fecha_movimiento DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (producto_id) REFERENCES productos(id),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  FOREIGN KEY (factura_id) REFERENCES facturas(id)
);

-- Tabla de órdenes de compra
CREATE TABLE IF NOT EXISTS ordenes_compra (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  numero_orden TEXT UNIQUE NOT NULL,
  proveedor_id INTEGER NOT NULL,
  fecha_orden DATE NOT NULL,
  fecha_esperada DATE,
  fecha_recepcion DATE,
  estado TEXT DEFAULT 'pendiente' CHECK(estado IN ('pendiente', 'parcial', 'recibida', 'cancelada')),
  subtotal REAL DEFAULT 0,
  descuento REAL DEFAULT 0,
  impuestos REAL DEFAULT 0,
  total REAL DEFAULT 0,
  notas TEXT,
  creado_por_id INTEGER NOT NULL,
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (proveedor_id) REFERENCES proveedores(id),
  FOREIGN KEY (creado_por_id) REFERENCES usuarios(id)
);

-- Tabla de detalles de órdenes de compra
CREATE TABLE IF NOT EXISTS ordenes_compra_detalle (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  orden_compra_id INTEGER NOT NULL,
  producto_id INTEGER NOT NULL,
  cantidad_ordenada INTEGER NOT NULL,
  cantidad_recibida INTEGER DEFAULT 0,
  precio_unitario REAL NOT NULL,
  descuento REAL DEFAULT 0,
  subtotal REAL NOT NULL,
  
  FOREIGN KEY (orden_compra_id) REFERENCES ordenes_compra(id),
  FOREIGN KEY (producto_id) REFERENCES productos(id)
);

-- ========================================
-- MÓDULO DE FACTURACIÓN Y FINANZAS
-- ========================================

-- Tabla de facturas
CREATE TABLE IF NOT EXISTS facturas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  numero_factura TEXT UNIQUE NOT NULL,
  paciente_id INTEGER NOT NULL,
  fecha_factura DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_vencimiento DATE,
  tipo_factura TEXT CHECK(tipo_factura IN ('venta', 'servicio', 'mixta')),
  
  -- Montos
  subtotal REAL DEFAULT 0,
  descuento REAL DEFAULT 0,
  descuento_porcentaje REAL DEFAULT 0,
  impuestos REAL DEFAULT 0,
  total REAL NOT NULL,
  
  -- Pagos
  monto_pagado REAL DEFAULT 0,
  saldo_pendiente REAL DEFAULT 0,
  estado_pago TEXT DEFAULT 'pendiente' CHECK(estado_pago IN ('pendiente', 'parcial', 'pagada', 'anulada')),
  
  -- Referencias
  consulta_id INTEGER,
  prescripcion_id INTEGER,
  orden_trabajo_id INTEGER,
  
  -- Metadata
  notas TEXT,
  terminos TEXT,
  vendedor_id INTEGER NOT NULL,
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_anulacion DATETIME,
  motivo_anulacion TEXT,
  
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (consulta_id) REFERENCES consultas(id),
  FOREIGN KEY (prescripcion_id) REFERENCES prescripciones_opticas(id),
  FOREIGN KEY (vendedor_id) REFERENCES usuarios(id)
);

-- Tabla de detalles de facturas
CREATE TABLE IF NOT EXISTS facturas_detalle (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  factura_id INTEGER NOT NULL,
  tipo_item TEXT CHECK(tipo_item IN ('producto', 'servicio')),
  producto_id INTEGER,
  descripcion TEXT NOT NULL,
  cantidad INTEGER NOT NULL DEFAULT 1,
  precio_unitario REAL NOT NULL,
  descuento REAL DEFAULT 0,
  subtotal REAL NOT NULL,
  impuestos REAL DEFAULT 0,
  total REAL NOT NULL,
  
  FOREIGN KEY (factura_id) REFERENCES facturas(id),
  FOREIGN KEY (producto_id) REFERENCES productos(id)
);

-- Tabla de pagos
CREATE TABLE IF NOT EXISTS pagos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  factura_id INTEGER NOT NULL,
  fecha_pago DATETIME DEFAULT CURRENT_TIMESTAMP,
  monto REAL NOT NULL,
  metodo_pago TEXT CHECK(metodo_pago IN ('efectivo', 'tarjeta_credito', 'tarjeta_debito', 'transferencia', 'cheque', 'otro')),
  referencia TEXT,
  banco TEXT,
  notas TEXT,
  recibido_por_id INTEGER NOT NULL,
  
  FOREIGN KEY (factura_id) REFERENCES facturas(id),
  FOREIGN KEY (recibido_por_id) REFERENCES usuarios(id)
);

-- Tabla de cotizaciones
CREATE TABLE IF NOT EXISTS cotizaciones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  numero_cotizacion TEXT UNIQUE NOT NULL,
  paciente_id INTEGER NOT NULL,
  fecha_cotizacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_vencimiento DATE,
  subtotal REAL DEFAULT 0,
  descuento REAL DEFAULT 0,
  impuestos REAL DEFAULT 0,
  total REAL NOT NULL,
  estado TEXT DEFAULT 'pendiente' CHECK(estado IN ('pendiente', 'aprobada', 'rechazada', 'vencida')),
  factura_id INTEGER,
  notas TEXT,
  creado_por_id INTEGER NOT NULL,
  
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (factura_id) REFERENCES facturas(id),
  FOREIGN KEY (creado_por_id) REFERENCES usuarios(id)
);

-- Tabla de detalles de cotizaciones
CREATE TABLE IF NOT EXISTS cotizaciones_detalle (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cotizacion_id INTEGER NOT NULL,
  producto_id INTEGER,
  descripcion TEXT NOT NULL,
  cantidad INTEGER NOT NULL DEFAULT 1,
  precio_unitario REAL NOT NULL,
  descuento REAL DEFAULT 0,
  subtotal REAL NOT NULL,
  
  FOREIGN KEY (cotizacion_id) REFERENCES cotizaciones(id),
  FOREIGN KEY (producto_id) REFERENCES productos(id)
);

-- Tabla de órdenes de trabajo (laboratorio)
CREATE TABLE IF NOT EXISTS ordenes_trabajo (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  numero_orden TEXT UNIQUE NOT NULL,
  paciente_id INTEGER NOT NULL,
  prescripcion_id INTEGER,
  fecha_orden DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_entrega_estimada DATE,
  fecha_entrega_real DATE,
  estado TEXT DEFAULT 'recibida' CHECK(estado IN ('recibida', 'en_proceso', 'terminada', 'entregada', 'cancelada')),
  tipo_trabajo TEXT,
  laboratorio_externo TEXT,
  costo_laboratorio REAL,
  precio_venta REAL,
  notas TEXT,
  creado_por_id INTEGER NOT NULL,
  
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (prescripcion_id) REFERENCES prescripciones_opticas(id),
  FOREIGN KEY (creado_por_id) REFERENCES usuarios(id)
);

-- Tabla de cuentas por cobrar
CREATE TABLE IF NOT EXISTS cuentas_por_cobrar (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  factura_id INTEGER NOT NULL UNIQUE,
  paciente_id INTEGER NOT NULL,
  monto_original REAL NOT NULL,
  monto_pendiente REAL NOT NULL,
  fecha_vencimiento DATE,
  dias_vencido INTEGER DEFAULT 0,
  estado TEXT DEFAULT 'vigente' CHECK(estado IN ('vigente', 'vencida', 'cobrada', 'incobrable')),
  notas TEXT,
  
  FOREIGN KEY (factura_id) REFERENCES facturas(id),
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id)
);

-- Tabla de cierre de caja
CREATE TABLE IF NOT EXISTS cierres_caja (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fecha_cierre DATE NOT NULL,
  hora_apertura TEXT,
  hora_cierre TEXT,
  usuario_id INTEGER NOT NULL,
  
  -- Montos iniciales
  monto_inicial REAL DEFAULT 0,
  
  -- Ingresos por método de pago
  efectivo REAL DEFAULT 0,
  tarjeta_credito REAL DEFAULT 0,
  tarjeta_debito REAL DEFAULT 0,
  transferencia REAL DEFAULT 0,
  cheque REAL DEFAULT 0,
  otros REAL DEFAULT 0,
  
  -- Totales
  total_ingresos REAL DEFAULT 0,
  total_egresos REAL DEFAULT 0,
  total_esperado REAL DEFAULT 0,
  total_contado REAL DEFAULT 0,
  diferencia REAL DEFAULT 0,
  
  notas TEXT,
  cerrado INTEGER DEFAULT 0,
  fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- ========================================
-- ÍNDICES ADICIONALES PARA OPTIMIZACIÓN
-- ========================================

CREATE INDEX IF NOT EXISTS idx_citas_fecha ON citas(fecha_cita);
CREATE INDEX IF NOT EXISTS idx_citas_paciente ON citas(paciente_id);
CREATE INDEX IF NOT EXISTS idx_citas_medico ON citas(medico_id);
CREATE INDEX IF NOT EXISTS idx_productos_codigo ON productos(codigo);
CREATE INDEX IF NOT EXISTS idx_productos_nombre ON productos(nombre);
CREATE INDEX IF NOT EXISTS idx_productos_categoria ON productos(categoria_id);
CREATE INDEX IF NOT EXISTS idx_facturas_numero ON facturas(numero_factura);
CREATE INDEX IF NOT EXISTS idx_facturas_paciente ON facturas(paciente_id);
CREATE INDEX IF NOT EXISTS idx_facturas_fecha ON facturas(fecha_factura);
CREATE INDEX IF NOT EXISTS idx_pagos_factura ON pagos(factura_id);
CREATE INDEX IF NOT EXISTS idx_movimientos_producto ON movimientos_inventario(producto_id);
CREATE INDEX IF NOT EXISTS idx_ordenes_trabajo_paciente ON ordenes_trabajo(paciente_id);
